import prisma from '../lib/prisma';

export class SchedulerLockService {
  private locks = new Map<string, { acquiredAt: number; ttl: number }>();
  private useDatabase = false; // Set to true when multi-instance

  async acquire(name: string, ttlMs = 60000): Promise<boolean> {
    if (!this.useDatabase) {
      // In-process lock
      const existing = this.locks.get(name);
      if (existing && Date.now() - existing.acquiredAt < existing.ttl) {
        return false;
      }
      this.locks.set(name, { acquiredAt: Date.now(), ttl: ttlMs });
      return true;
    }

    // Database lock for multi-instance
    try {
      await prisma.auditLog.create({
        data: {
          action: 'SCHEDULER_LOCK',
          resource: `scheduler:${name}`,
          metadata: JSON.stringify({ lockName: name, ttl: ttlMs, acquiredAt: new Date().toISOString() }),
        },
      });
      return true;
    } catch {
      return false;
    }
  }

  async release(name: string) {
    this.locks.delete(name);
  }

  isLocked(name: string): boolean {
    const existing = this.locks.get(name);
    if (!existing) return false;
    if (Date.now() - existing.acquiredAt >= existing.ttl) {
      this.locks.delete(name);
      return false;
    }
    return true;
  }
}

export const schedulerLockService = new SchedulerLockService();
