import { TripRepository } from '../repositories/trip.repository';
import { FeatureAccessService } from './feature-access.service';
import { AppError } from '../errors/app-error';
import { NotificationGeneratorService } from './notification-generator.service';
import prisma from '../lib/prisma';

export class TripService {
  private repository: TripRepository;
  private notifGen: NotificationGeneratorService;
  private featureAccess: FeatureAccessService;

  constructor() {
    this.repository = new TripRepository();
    this.notifGen = new NotificationGeneratorService();
    this.featureAccess = new FeatureAccessService();
  }

  async getAll(userId: string) {
    return this.repository.findAllByUserId(userId);
  }

  async getById(id: string, userId: string) {
    return this.repository.findByIdAndUser(id, userId);
  }

  async create(userId: string, data: any) {
    await this.featureAccess.enforceTripLimit(userId);
    return this.repository.create({ userId, ...data });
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

      return updatedTrip;
    });
  }
}
