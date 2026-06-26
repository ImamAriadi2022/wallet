import prisma from "@/server/shared/database/Prisma";

export class AnalyticsRepository {
  async countEvents(eventName?: string, category?: string, startDate?: Date, endDate?: Date) {
    const where: any = {};
    if (eventName) where.eventName = eventName;
    if (category) where.eventCategory = category;
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = startDate;
      if (endDate) where.createdAt.lte = endDate;
    }
    return prisma.analyticsEvent.count({ where });
  }

  async getEventsByCategory(category: string, startDate?: Date, endDate?: Date, limit = 50) {
    const where: any = { eventCategory: category };
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = startDate;
      if (endDate) where.createdAt.lte = endDate;
    }
    return prisma.analyticsEvent.groupBy({
      by: ['eventName'],
      where,
      _count: { id: true },
      orderBy: { _count: { id: 'desc' } },
      take: limit,
    });
  }

  async getUniqueUsersByEvent(eventName: string, startDate?: Date, endDate?: Date) {
    const where: any = { eventName, userId: { not: null } };
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = startDate;
      if (endDate) where.createdAt.lte = endDate;
    }
    const result = await prisma.analyticsEvent.findMany({
      where,
      select: { userId: true },
      distinct: ['userId'],
    });
    return result.length;
  }
}
