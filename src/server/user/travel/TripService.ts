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

  async getOrCreateSavingAccount(trip: any, userId: string, tx?: any) {
    const db = tx || prisma;
    let savingAccountId = '';
    let notesObj: any = {};
    if (trip.notes) {
      try {
        notesObj = JSON.parse(trip.notes);
        savingAccountId = notesObj.savingAccountId || '';
      } catch (e) {}
    }

    let account = null;
    if (savingAccountId) {
      account = await db.account.findFirst({ where: { id: savingAccountId, userId } });
    }

    if (!account) {
      // Fallback: search for an existing unarchived savings account with the same name for this user
      account = await db.account.findFirst({
        where: {
          userId,
          name: trip.title,
          type: 'DIGITAL_SAVINGS',
          isArchived: false
        }
      });

      if (account) {
        // Recover and link it back to the trip
        notesObj.savingAccountId = account.id;
        await db.trip.update({
          where: { id: trip.id },
          data: { notes: JSON.stringify(notesObj) }
        });
      }
    }

    if (!account) {
      // Create a unique saving account for this trip
      account = await db.account.create({
        data: {
          userId,
          name: trip.title, // "sesuai judul travel nya"
          type: 'DIGITAL_SAVINGS',
          balance: trip.savedAmount || 0,
          color: '#0ea5e9',
          icon: 'plane',
        }
      });
      notesObj.savingAccountId = account.id;
      await db.trip.update({
        where: { id: trip.id },
        data: { notes: JSON.stringify(notesObj) }
      });
    }
    return account;
  }

  async create(userId: string, data: any) {
    await this.featureAccess.enforceTripLimit(userId);

    // Create the unique saving account first
    const newAccount = await prisma.account.create({
      data: {
        userId,
        name: data.title, // "sesuai judul travel nya"
        type: 'DIGITAL_SAVINGS',
        balance: 0,
        color: '#0ea5e9',
        icon: 'plane',
      }
    });

    let notesObj: any = {};
    if (data.notes) {
      try {
        notesObj = JSON.parse(data.notes);
      } catch (e) {}
    }
    notesObj.savingAccountId = newAccount.id;
    const notesStr = JSON.stringify(notesObj);

    const tripData = { ...data, notes: notesStr };
    const trip = await this.repository.create({ userId, ...tripData });

    await this.analytics.trackUserEvent(userId, 'TRIP_CREATED', 'TRAVEL', { tripId: trip.id, title: trip.title });
    return trip;
  }

  async update(id: string, userId: string, data: any) {
    const existing = await this.repository.findByIdAndUser(id, userId);
    if (!existing) return null;

    // Sync account name if trip title changes
    if (data.title && data.title !== existing.title) {
      let savingAccountId = '';
      if (existing.notes) {
        try {
          const notesObj = JSON.parse(existing.notes);
          savingAccountId = notesObj.savingAccountId || '';
        } catch (e) {}
      }
      if (savingAccountId) {
        await prisma.account.update({
          where: { id: savingAccountId },
          data: { name: data.title }
        }).catch(() => {});
      }
    }

    // Merge notes to prevent erasing existing fields like savingAccountId
    if (data.notes) {
      let existingNotes: any = {};
      if (existing.notes) {
        try {
          existingNotes = JSON.parse(existing.notes);
        } catch (e) {}
      }
      let incomingNotes: any = {};
      try {
        incomingNotes = JSON.parse(data.notes);
      } catch (e) {}

      const mergedNotes = { ...existingNotes, ...incomingNotes };
      data.notes = JSON.stringify(mergedNotes);
    }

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

    // Archive saving account
    let savingAccountId = '';
    if (existing.notes) {
      try {
        const notesObj = JSON.parse(existing.notes);
        savingAccountId = notesObj.savingAccountId || '';
      } catch (e) {}
    }
    if (savingAccountId) {
      await prisma.account.update({
        where: { id: savingAccountId },
        data: { isArchived: true }
      }).catch(() => {});
    }

    return this.repository.delete(id);
  }

  async addExpense(id: string, userId: string, amount: number) {
    const existing = await this.repository.findByIdAndUser(id, userId);
    if (!existing) return null;

    const newExpense = existing.actualExpense + amount;
    const newSaved = Math.max(0, existing.savedAmount - amount);

    return prisma.$transaction(async (tx) => {
      // Deduct from travel saving account balance as well when expense is added (if saving account is present)
      let savingAccountId = '';
      if (existing.notes) {
        try {
          const notesObj = JSON.parse(existing.notes);
          savingAccountId = notesObj.savingAccountId || '';
        } catch (e) {}
      }
      if (savingAccountId) {
        await tx.account.update({
          where: { id: savingAccountId },
          data: { balance: { decrement: Math.min(amount, existing.savedAmount) } }
        }).catch(() => {});
      }

      const result = await tx.trip.update({
        where: { id },
        data: { actualExpense: newExpense, savedAmount: newSaved }
      });

      await this.analytics.trackUserEvent(userId, 'TRIP_EXPENSE_ADDED', 'TRAVEL', { tripId: id, title: existing.title, amount });
      return result;
    });
  }

  async save(id: string, userId: string, amount: number, accountId: string) {
    const trip = await this.repository.findByIdAndUser(id, userId);
    if (!trip) throw new AppError(404, 'Trip not found');

    const account = await prisma.account.findFirst({ where: { id: accountId, userId } });
    if (!account) throw new AppError(404, 'Account not found');
    if (account.balance < amount) throw new AppError(400, 'Insufficient account balance');

    return prisma.$transaction(async (tx) => {
      // Get or create unique saving account for this trip
      const travelAccount = await this.getOrCreateSavingAccount(trip, userId, tx);

      // Decrement source account balance
      await tx.account.update({ where: { id: accountId }, data: { balance: { decrement: amount } } });

      // Increment travel saving account balance
      await tx.account.update({ where: { id: travelAccount.id }, data: { balance: { increment: amount } } });

      // Update trip's savedAmount
      const updatedTrip = await tx.trip.update({
        where: { id },
        data: { savedAmount: { increment: amount } },
      });

      // Create transaction log
      await tx.transaction.create({
        data: {
          userId,
          accountId,
          type: 'TRANSFER',
          amount,
          description: `Travel saving: ${trip.title}`,
          category: 'TRAVEL_SAVING',
          toAccountId: travelAccount.id,
        },
      });

      await this.analytics.trackUserEvent(userId, 'TRIP_SAVED', 'TRAVEL', { tripId: id, title: trip.title, amount });
      return updatedTrip;
    });
  }
}
