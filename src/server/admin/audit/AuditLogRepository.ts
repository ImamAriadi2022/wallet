import { BaseRepository } from "@/server/shared/lib/BaseRepository";
import { AuditLog, Prisma } from '@prisma/client';
import prisma from "@/server/shared/database/Prisma";

export class AuditLogRepository extends BaseRepository<AuditLog, Prisma.AuditLogUncheckedCreateInput, Prisma.AuditLogUncheckedUpdateInput> {
  constructor() {
    super(prisma, prisma.auditLog);
  }

  async findWithFilters(filters: {
    userId?: string;
    action?: string;
    resource?: string;
    startDate?: Date;
    endDate?: Date;
    search?: string;
    page?: number;
    limit?: number;
    severity?: string;
    requestId?: string;
  }) {
    const { page = 1, limit = 20, userId, action, resource, startDate, endDate, search, severity, requestId } = filters;
    const where: any = {};

    if (userId) where.userId = userId;
    if (action) where.action = action;
    if (resource) where.resource = resource;
    if (severity) where.severity = severity;
    if (requestId) where.requestId = requestId;
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = startDate;
      if (endDate) where.createdAt.lte = endDate;
    }
    if (search) {
      where.OR = [
        { action: { contains: search } },
        { resource: { contains: search } },
        { metadata: { contains: search } },
      ];
    }

    const [data, total] = await Promise.all([
      this.prisma.auditLog.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        include: { user: { select: { id: true, email: true, username: true, name: true } } },
      }),
      this.prisma.auditLog.count({ where }),
    ]);

    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }
}
