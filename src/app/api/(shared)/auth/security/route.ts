import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { SessionRepository } from '@/server/shared/auth/SessionRepository';
import { AuditLogService } from '@/server/admin/audit/AuditLogService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';

export async function GET(req: NextRequest) {
  try {
    const authenticatedUser = await authGuard(req);

    const sessionRepo = new SessionRepository();
    const sessions = await sessionRepo.findActiveByUserId(authenticatedUser.id);

    const loginSessions = sessions.map((s, i) => ({
      id: s.id,
      deviceName: s.deviceName,
      ipAddress: s.ipAddress,
      userAgent: s.userAgent,
      createdAt: s.createdAt.toISOString(),
      isCurrent: i === sessions.length - 1,
    }));

    const lastLogin = sessions.length > 0
      ? {
          timestamp: sessions[sessions.length - 1].createdAt.toISOString(),
          device: sessions[sessions.length - 1].deviceName,
          location: 'Unknown',
        }
      : null;

    const auditService = new AuditLogService();
    const { data: auditLogs } = await auditService.getAll({ userId: authenticatedUser.id, limit: 5 });

    const recentActivity = auditLogs.map((log) => ({
      text: log.action.replace(/_/g, ' '),
      timestamp: log.createdAt.toISOString(),
    }));

    const passwordLog = auditLogs.find((l) => l.action === 'PASSWORD_CHANGED');
    const passwordChangedAt = passwordLog ? passwordLog.createdAt.toISOString() : null;

    return NextResponse.json(successResponse({
      sessions: loginSessions,
      lastLogin,
      recentActivity,
      passwordChangedAt,
    }, 'Security data retrieved successfully'));
  } catch (error) {
    return handleError(error);
  }
}
