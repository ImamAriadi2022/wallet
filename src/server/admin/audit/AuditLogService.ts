import { AuditLogRepository } from "@/server/admin/audit/AuditLogRepository";

export class AuditLogService {
  private repository: AuditLogRepository;

  constructor() {
    this.repository = new AuditLogRepository();
  }

  async getAll(filters: {
    userId?: string;
    action?: string;
    resource?: string;
    startDate?: Date;
    endDate?: Date;
    search?: string;
    page?: number;
    limit?: number;
  }) {
    return this.repository.findWithFilters(filters);
  }

  async log(params: {
    userId?: string;
    action: string;
    resource: string;
    resourceId?: string;
    metadata?: any;
    ipAddress?: string;
    userAgent?: string;
    severity?: string;
    requestId?: string;
  }) {
    return this.repository.create({
      userId: params.userId || null,
      action: params.action,
      resource: params.resource,
      resourceId: params.resourceId || null,
      metadata: params.metadata ? JSON.stringify(params.metadata) : null,
      ipAddress: params.ipAddress || null,
      userAgent: params.userAgent || null,
      severity: params.severity || 'LOW',
      requestId: params.requestId || null,
    });
  }
}
