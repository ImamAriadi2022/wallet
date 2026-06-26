import { SubscriptionRepository } from "@/server/user/billing/SubscriptionRepository";
import { PlanRepository } from "@/server/admin/settings/PlanRepository";
import { CouponRepository } from "@/server/admin/settings/CouponRepository";
import { AuditLogService } from "@/server/admin/audit/AuditLogService";
import { NotificationGeneratorService } from "@/server/user/notifications/NotificationGeneratorService";
import { AppError } from "@/server/shared/errors/AppError";
import prisma from "@/server/shared/database/Prisma";
import { AnalyticsTrackingService } from "@/server/admin/analytics/AnalyticsTrackingService";

export class SubscriptionService {
  private repository: SubscriptionRepository;
  private planRepo: PlanRepository;
  private couponRepo: CouponRepository;

  private auditLog: AuditLogService;
  private notifGen: NotificationGeneratorService;
  private analytics: AnalyticsTrackingService;

  constructor() {
    this.repository = new SubscriptionRepository();
    this.planRepo = new PlanRepository();
    this.couponRepo = new CouponRepository();
    this.auditLog = new AuditLogService();
    this.notifGen = new NotificationGeneratorService();
    this.analytics = new AnalyticsTrackingService();
  }

  async getByUserId(userId: string) {
    return this.repository.findByUserId(userId);
  }

  async getAll() {
    return this.repository.findAllWithUserAndPlan();
  }

  async createDefaultSubscription(userId: string) {
    const existing = await this.repository.findByUserId(userId);
    if (existing) return existing;
    const freePlan = await this.planRepo.findUnique({ where: { slug: 'free' } });
    if (!freePlan) throw new AppError(500, 'Free plan not found');
    const result = await this.repository.create({
      userId,
      planId: freePlan.id,
      status: 'ACTIVE',
      isLifetime: freePlan.isLifetime,
    });
    await this.notifGen.subscriptionCreated(userId, freePlan.slug, result.id);
    await this.analytics.trackUserEvent(userId, 'SUBSCRIPTION_CREATED', 'SUBSCRIPTION', { subscriptionId: result.id, planSlug: freePlan.slug });
    return result;
  }

  async upgrade(userId: string, data: { planId: string; couponCode?: string }) {
    const plan = await this.planRepo.findUnique({ where: { id: data.planId } });
    if (!plan) throw new AppError(404, 'Plan not found');
    let amount = plan.price;
    if (data.couponCode) {
      const coupon = await this.couponRepo.findByCode(data.couponCode);
      if (!coupon || !coupon.isActive) throw new AppError(400, 'Invalid or expired coupon');
      if (coupon.expiresAt && new Date() > coupon.expiresAt) throw new AppError(400, 'Coupon has expired');
      if (coupon.maxUsage > 0 && coupon.usedCount >= coupon.maxUsage) throw new AppError(400, 'Coupon usage limit reached');
      if (coupon.type === 'PERCENTAGE') amount -= (amount * coupon.value) / 100;
      else if (coupon.type === 'FIXED') amount = Math.max(0, amount - coupon.value);
      await this.couponRepo.update(coupon.id, { usedCount: coupon.usedCount + 1 } as any);
    }
    return prisma.$transaction(async (tx) => {
      const sub = await tx.subscription.upsert({
        where: { userId },
        update: {
          planId: plan.id,
          status: 'ACTIVE',
          isLifetime: plan.isLifetime,
          expiresAt: plan.isLifetime ? null : new Date(Date.now() + plan.durationDays * 86400000),
        },
        create: {
          userId,
          planId: plan.id,
          status: 'ACTIVE',
          isLifetime: plan.isLifetime,
          expiresAt: plan.isLifetime ? null : new Date(Date.now() + plan.durationDays * 86400000),
        },
      });
      if (amount > 0) {
        const count = await tx.invoice.count();
        await tx.invoice.create({
          data: {
            userId,
            subscriptionId: sub.id,
            invoiceNumber: `INV-${String(count + 1).padStart(6, '0')}`,
            amount,
            status: 'PENDING',
          },
        });
      }
      await this.auditLog.log({ userId, action: 'SUBSCRIPTION_UPGRADED', resource: 'Subscription', resourceId: sub.id, metadata: { planId: plan.id, planSlug: plan.slug, couponCode: data.couponCode, amount } });
      await this.notifGen.subscriptionUpgraded(userId, plan.slug, sub.id);
      await this.analytics.trackUserEvent(userId, 'SUBSCRIPTION_UPGRADED', 'SUBSCRIPTION', { subscriptionId: sub.id, planSlug: plan.slug, amount });
      return sub;
    });
  }
}
