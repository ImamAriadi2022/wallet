import prisma from "@/server/shared/database/Prisma";

interface ErrorEvent {
  type: 'UNHANDLED' | 'DATABASE' | 'VALIDATION' | 'PERMISSION' | 'AUTHENTICATION' | 'API';
  message: string;
  stack?: string;
  requestId?: string;
  userId?: string;
  path?: string;
  method?: string;
  statusCode?: number;
  metadata?: any;
}

export class ErrorMonitoringService {
  private errors: ErrorEvent[] = [];
  private maxSize = 1000;

  async track(event: ErrorEvent) {
    const entry = {
      ...event,
      timestamp: new Date().toISOString(),
    };

    this.errors.push(entry);
    if (this.errors.length > this.maxSize) this.errors.shift();

    // Log critical errors to database
    if (event.type === 'AUTHENTICATION' || event.type === 'PERMISSION') {
      try {
        await prisma.auditLog.create({
          data: {
            userId: event.userId || null,
            action: `${event.type}_ERROR`,
            resource: 'SYSTEM',
            metadata: JSON.stringify({
              type: event.type,
              message: event.message,
              path: event.path,
              statusCode: event.statusCode,
            }),
            ipAddress: null,
            userAgent: null,
          },
        });
      } catch {
        // Silently fail — don't break the app for logging
      }
    }

    // Log to console in structured format
    console.error(`[${event.type}] ${event.message}`, {
      requestId: event.requestId,
      userId: event.userId,
      path: event.path,
      statusCode: event.statusCode,
    });
  }

  getRecent(count = 50): ErrorEvent[] {
    return this.errors.slice(-count);
  }

  getStats() {
    const counts: Record<string, number> = {};
    for (const e of this.errors) {
      counts[e.type] = (counts[e.type] || 0) + 1;
    }
    return {
      total: this.errors.length,
      byType: counts,
      recentType: this.errors[this.errors.length - 1]?.type || null,
    };
  }

  getByType(type: string): ErrorEvent[] {
    return this.errors.filter(e => e.type === type).slice(-20);
  }
}

export const errorMonitoringService = new ErrorMonitoringService();
