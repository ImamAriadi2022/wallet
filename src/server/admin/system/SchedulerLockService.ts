import prisma from "@/server/shared/database/Prisma";

interface LockEntry {
  acquiredAt: number;
  ttl: number;
}

export class SchedulerLockService {
  private locks = new Map<string, LockEntry>();

  async acquire(name: string, ttlMs = 60000): Promise<boolean> {
    const now = Date.now();

    const cached = this.locks.get(name);
    if (cached && now - cached.acquiredAt < cached.ttl) {
      return false;
    }

    try {
      const cutoff = new Date(now - ttlMs);
      const activeLock = await prisma.auditLog.findFirst({
        where: {
          action: 'SCHEDULER_LOCK',
          resource: `scheduler:${name}`,
          createdAt: { gte: cutoff },
        },
      });

      if (activeLock) {
        this.locks.set(name, { acquiredAt: activeLock.createdAt.getTime(), ttl: ttlMs });
        return false;
      }

      await prisma.auditLog.create({
        data: {
          action: 'SCHEDULER_LOCK',
          resource: `scheduler:${name}`,
          severity: 'LOW',
          metadata: JSON.stringify({
            lockName: name,
            ttl: ttlMs,
            acquiredAt: new Date(now).toISOString(),
          }),
        },
      });

      this.locks.set(name, { acquiredAt: now, ttl: ttlMs });
      return true;
    } catch {
      return false;
    }
  }

  async release(name: string) {
    this.locks.delete(name);
  }

  isLocked(name: string): boolean {
    const cached = this.locks.get(name);
    if (!cached) return false;
    if (Date.now() - cached.acquiredAt >= cached.ttl) {
      this.locks.delete(name);
      return false;
    }
    return true;
  }
}

export const schedulerLockService = new SchedulerLockService();
