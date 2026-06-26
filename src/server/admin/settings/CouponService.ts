import { CouponRepository } from "@/server/admin/settings/CouponRepository";
import { AppError } from "@/server/shared/errors/AppError";

export class CouponService {
  private repository: CouponRepository;

  constructor() {
    this.repository = new CouponRepository();
  }

  async getAll() {
    return this.repository.findMany({ orderBy: { createdAt: 'desc' } });
  }

  async getById(id: string) {
    const coupon = await this.repository.findUnique({ where: { id } });
    if (!coupon) throw new AppError(404, 'Coupon not found');
    return coupon;
  }

  async create(data: any) {
    const existing = await this.repository.findByCode(data.code);
    if (existing) throw new AppError(409, 'Coupon with this code already exists');
    if (data.allowedPlans && Array.isArray(data.allowedPlans)) {
      data.allowedPlans = data.allowedPlans.join(',');
    }
    return this.repository.create(data);
  }

  async update(id: string, data: any) {
    const coupon = await this.repository.findUnique({ where: { id } });
    if (!coupon) throw new AppError(404, 'Coupon not found');
    if (data.allowedPlans && Array.isArray(data.allowedPlans)) {
      data.allowedPlans = data.allowedPlans.join(',');
    }
    return this.repository.update(id, data);
  }

  async delete(id: string) {
    const coupon = await this.repository.findUnique({ where: { id } });
    if (!coupon) throw new AppError(404, 'Coupon not found');
    return this.repository.delete(id);
  }

  async validateCode(code: string, planSlug?: string) {
    const coupon = await this.repository.findByCode(code);
    if (!coupon) return null;
    if (!coupon.isActive) return null;
    if (coupon.expiresAt && new Date() > coupon.expiresAt) return null;
    if (coupon.maxUsage > 0 && coupon.usedCount >= coupon.maxUsage) return null;
    if (planSlug && coupon.allowedPlans) {
      const allowed = coupon.allowedPlans.split(',').map(s => s.trim()).filter(Boolean);
      if (allowed.length > 0 && !allowed.includes(planSlug)) return null;
    }
    return coupon;
  }
}
