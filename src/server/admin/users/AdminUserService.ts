import prisma from "@/server/shared/database/Prisma";
import { AppError, NotFoundError } from "@/server/shared/errors/AppError";

export class AdminUserService {
  async getAll(query: { page?: number; limit?: number; search?: string; status?: string }) {
    const page = query.page || 1;
    const limit = query.limit || 20;
    const where: any = {};

    if (query.search) {
      where.OR = [
        { email: { contains: query.search } },
        { username: { contains: query.search } },
        { name: { contains: query.search } },
      ];
    }
    if (query.status) where.status = query.status;

    const [data, total] = await Promise.all([
      prisma.user.findMany({
        where,
        select: {
          id: true,
          email: true,
          username: true,
          name: true,
          avatar: true,
          status: true,
          createdAt: true,
          updatedAt: true,
          subscription: {
            select: {
              status: true,
              startedAt: true,
              expiresAt: true,
              isLifetime: true,
              plan: { select: { name: true, slug: true } },
            },
          },
          aiQuota: {
            select: { dailyLimit: true },
          },
        },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.user.count({ where }),
    ]);

    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async getById(id: string) {
    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true, email: true, username: true, name: true, avatar: true, status: true, createdAt: true, updatedAt: true,
        profile: { select: { fullName: true, bio: true, phone: true, country: true, dateOfBirth: true } },
        subscription: { select: { id: true, status: true, planId: true, plan: { select: { name: true, slug: true } }, expiresAt: true, isLifetime: true } },
        aiQuota: { select: { dailyLimit: true, usedToday: true, lastResetDate: true } },
      },
    });
    if (!user) throw new NotFoundError('User not found');
    return user;
  }

  async update(id: string, data: { name?: string; email?: string; status?: string }) {
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) throw new NotFoundError('User not found');
    return prisma.user.update({ where: { id }, data, select: { id: true, email: true, username: true, name: true, avatar: true, status: true } });
  }

  async suspend(id: string) {
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) throw new NotFoundError('User not found');
    return prisma.user.update({ where: { id }, data: { status: 'SUSPENDED' }, select: { id: true, email: true, username: true, status: true } });
  }

  async activate(id: string) {
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) throw new NotFoundError('User not found');
    return prisma.user.update({ where: { id }, data: { status: 'ACTIVE' }, select: { id: true, email: true, username: true, status: true } });
  }

  async resetAiQuota(id: string) {
    const quota = await prisma.aIQuota.findUnique({ where: { userId: id } });
    if (!quota) throw new NotFoundError('AI quota not found for this user');
    return prisma.aIQuota.update({ where: { userId: id }, data: { usedToday: 0, lastResetDate: new Date() } });
  }

  async resetSubscription(id: string) {
    const sub = await prisma.subscription.findUnique({ where: { userId: id } });
    if (!sub) throw new NotFoundError('Subscription not found for this user');
    const freePlan = await prisma.plan.findUnique({ where: { slug: 'free' } });
    if (!freePlan) throw new AppError(500, 'Free plan not found');
    return prisma.subscription.update({ where: { userId: id }, data: { planId: freePlan.id, status: 'ACTIVE', isLifetime: false, expiresAt: null } });
  }
}
