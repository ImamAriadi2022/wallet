import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { AuditLogService } from '@/server/admin/audit/AuditLogService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';
import { z } from 'zod';

const ActivityLogSchema = z.object({
  type: z.enum(["FINANCE", "TASK", "PROJECT", "SOCIAL", "TRAVEL"]),
  title: z.string().min(1),
  description: z.string().min(1),
  timestamp: z.string().optional(),
});

export async function GET(req: NextRequest) {
  try {
    const user = await authGuard(req);
    
    const service = new AuditLogService();
    const result = await service.getAll({
      userId: user.id,
      limit: 100,
    });

    const activities: any[] = [];
    const aiAccessHistory: any[] = [];

    for (const log of result.data) {
      if (log.action === 'AI_EXECUTED') {
        let accessedData: string[] = ["AI Engine"];
        if (log.metadata) {
          try {
            const meta = JSON.parse(log.metadata);
            if (meta.feature) {
              accessedData = [meta.feature];
            }
          } catch (e) {}
        }
        aiAccessHistory.push({
          id: log.id,
          timestamp: log.createdAt.toISOString().replace("T", " ").slice(0, 16),
          action: "AI Execution",
          accessedData,
        });
      } else {
        let description = '';
        if (log.metadata) {
          try {
            const meta = JSON.parse(log.metadata);
            description = meta.description || '';
          } catch (e) {
            description = log.metadata;
          }
        }
        
        // Ensure resource is one of the valid frontend types, fallback to FINANCE if not
        const validTypes = ["FINANCE", "TASK", "PROJECT", "SOCIAL", "TRAVEL"];
        const type = validTypes.includes(log.resource) ? log.resource : "FINANCE";

        activities.push({
          id: log.id,
          type,
          title: log.action,
          description: description || log.resourceId || '',
          timestamp: log.createdAt.toISOString().replace("T", " ").slice(0, 16),
        });
      }
    }

    return NextResponse.json(successResponse({
      activities,
      aiAccessHistory,
    }, 'Activity and audit history retrieved'));
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await authGuard(req);
    const body = await req.json();
    const payload = ActivityLogSchema.parse(body);

    const service = new AuditLogService();
    const log = await service.log({
      userId: user.id,
      action: payload.title,
      resource: payload.type,
      metadata: { description: payload.description },
    });

    const mapped = {
      id: log.id,
      type: log.resource,
      title: log.action,
      description: payload.description,
      timestamp: log.createdAt.toISOString().replace("T", " ").slice(0, 16),
    };

    return NextResponse.json(successResponse(mapped, 'Activity logged successfully'), { status: 201 });
  } catch (error) {
    return handleError(error);
  }
}
