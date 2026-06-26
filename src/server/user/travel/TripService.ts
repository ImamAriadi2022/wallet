import { TripRepository } from "@/server/user/travel/TripRepository";
import { FeatureAccessService } from "@/server/admin/system/FeatureAccessService";
import { AppError } from "@/server/shared/errors/AppError";
import { NotificationGeneratorService } from "@/server/user/notifications/NotificationGeneratorService";
import prisma from "@/server/shared/database/Prisma";
import { AnalyticsTrackingService } from "@/server/admin/analytics/AnalyticsTrackingService";

export class TripService {
  private repository: TripRepository;
  private notifGen: NotificationGeneratorService;
  private featureAccess: FeatureAccessService;
  private analytics: AnalyticsTrackingService;

  constructor() {
    this.repository = new TripRepository();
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
    await this.featureAccess.enforceTripLimit(userId);
    const trip = await this.repository.create({ userId, ...data });
    await this.analytics.trackUserEvent(userId, 'TRIP_CREATED', 'TRAVEL', { tripId: trip.id, title: trip.title });
    return trip;
  }

  async update(id: string, userId: string, data: any) {
    const existing = await this.repository.findByIdAndUser(id, userId);
    if (!existing) return null;
    const result = await this.repository.update(id, data);
    if (result) {
      if (data.status === 'ACTIVE' && existing.status !== 'ACTIVE') {
        await this.notifGen.tripActive(userId, result.title, result.id);
      } else if (data.status === 'COMPLETED' && existing.status !== 'COMPLETED') {
        await this.notifGen.tripCompleted(userId, result.title, result.id);
        await this.analytics.trackUserEvent(userId, 'TRIP_COMPLETED', 'TRAVEL', { tripId: result.id, title: result.title });
      } else if (data.status === 'READY' && existing.status !== 'READY') {
        const daysUntil = result.startDate ? Math.ceil((new Date(result.startDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)) : 0;
        await this.notifGen.tripReady(userId, result.title, result.id, Math.max(0, daysUntil));
      }
    }
    return result;
  }

  async delete(id: string, userId: string) {
    const existing = await this.repository.findByIdAndUser(id, userId);
    if (!existing) return null;
    return this.repository.delete(id);
  }

  async addExpense(id: string, userId: string, amount: number) {
    const existing = await this.repository.findByIdAndUser(id, userId);
    if (!existing) return null;
    const newExpense = existing.actualExpense + amount;
    const newSaved = Math.max(0, existing.savedAmount - amount);
    const result = await this.repository.update(id, { actualExpense: newExpense, savedAmount: newSaved });
    await this.analytics.trackUserEvent(userId, 'TRIP_EXPENSE_ADDED', 'TRAVEL', { tripId: id, title: existing.title, amount });
    return result;
  }

  async save(id: string, userId: string, amount: number, accountId: string) {
    const trip = await this.repository.findByIdAndUser(id, userId);
    if (!trip) throw new AppError(404, 'Trip not found');

    const account = await prisma.account.findFirst({ where: { id: accountId, userId } });
    if (!account) throw new AppError(404, 'Account not found');
    if (account.balance < amount) throw new AppError(400, 'Insufficient account balance');

    return prisma.$transaction(async (tx) => {
      await tx.account.update({ where: { id: accountId }, data: { balance: { decrement: amount } } });

      const updatedTrip = await tx.trip.update({
        where: { id },
        data: { savedAmount: { increment: amount } },
      });

      await tx.transaction.create({
        data: {
          userId,
          accountId,
          type: 'EXPENSE',
          amount,
          description: `Travel saving: ${trip.title}`,
          category: 'TRAVEL_SAVING',
        },
      });

      await this.analytics.trackUserEvent(userId, 'TRIP_SAVED', 'TRAVEL', { tripId: id, title: trip.title, amount });
      return updatedTrip;
    });
  }
}
