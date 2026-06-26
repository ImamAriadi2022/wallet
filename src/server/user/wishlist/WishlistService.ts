import { WishlistRepository } from "@/server/user/wishlist/WishlistRepository";
import { FeatureAccessService } from "@/server/admin/system/FeatureAccessService";
import { AppError } from "@/server/shared/errors/AppError";
import { NotificationGeneratorService } from "@/server/user/notifications/NotificationGeneratorService";
import prisma from "@/server/shared/database/Prisma";
import { AnalyticsTrackingService } from "@/server/admin/analytics/AnalyticsTrackingService";

export class WishlistService {
  private repository: WishlistRepository;
  private notifGen: NotificationGeneratorService;
  private featureAccess: FeatureAccessService;
  private analytics: AnalyticsTrackingService;

  constructor() {
    this.repository = new WishlistRepository();
    this.notifGen = new NotificationGeneratorService();
    this.featureAccess = new FeatureAccessService();
    this.analytics = new AnalyticsTrackingService();
  }

  async getAll(userId: string) {
    return this.repository.findAllByUserId(userId);
  }

  async getById(id: string, userId: string) {
    return this.repository.findByIdAndUser(id, userId);
  }

  async create(userId: string, data: any) {
    await this.featureAccess.enforceWishlistLimit(userId);
    const result = await this.repository.create({ userId, ...data });
    await this.notifGen.wishlistAdded(userId, result.title, result.id);
    await this.analytics.trackUserEvent(userId, 'WISHLIST_CREATED', 'WISHLIST', { wishlistId: result.id, title: result.title });
    return result;
  }

  async update(id: string, userId: string, data: any) {
    const existing = await this.repository.findByIdAndUser(id, userId);
    if (!existing) return null;

    if (data.status === 'READY_TO_BUY') {
      data.currentPrice = data.currentPrice || existing.currentPrice;
    }

    const result = await this.repository.update(id, data);
    if (result && data.status === 'READY_TO_BUY' && existing.status !== 'READY_TO_BUY') {
      await this.notifGen.wishlistReadyToBuy(userId, result.title, result.id);
    }
    return result;
  }

  async delete(id: string, userId: string) {
    const existing = await this.repository.findByIdAndUser(id, userId);
    if (!existing) return null;
    return this.repository.delete(id);
  }

  async save(id: string, userId: string, amount: number, accountId: string) {
    const wishlist = await this.repository.findByIdAndUser(id, userId);
    if (!wishlist) throw new AppError(404, 'Wishlist not found');

    const account = await prisma.account.findFirst({ where: { id: accountId, userId } });
    if (!account) throw new AppError(404, 'Account not found');
    if (account.balance < amount) throw new AppError(400, 'Insufficient account balance');

    return prisma.$transaction(async (tx) => {
      await tx.account.update({ where: { id: accountId }, data: { balance: { decrement: amount } } });

      const updatedWishlist = await tx.wishlist.update({
        where: { id },
        data: { savedAmount: { increment: amount } },
      });

      await tx.transaction.create({
        data: {
          userId,
          accountId,
          type: 'EXPENSE',
          amount,
          description: `Wishlist saving: ${wishlist.title}`,
          category: 'WISHLIST_SAVING',
        },
      });

      await this.analytics.trackUserEvent(userId, 'WISHLIST_SAVED', 'WISHLIST', { wishlistId: id, title: wishlist.title, amount });
      return updatedWishlist;
    });
  }
}
