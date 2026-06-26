import { analyticsBatchService } from "@/server/admin/analytics/AnalyticsBatchService";

interface TrackEventData {
  userId?: string | null;
  eventName: string;
  eventCategory: string;
  eventSource?: string | null;
  metadata?: Record<string, any> | null;
  ipAddress?: string | null;
  userAgent?: string | null;
  sessionId?: string | null;
}

export class AnalyticsTrackingService {
  async track(data: TrackEventData): Promise<void> {
    analyticsBatchService.enqueue({
      userId: data.userId || null,
      eventName: data.eventName,
      eventCategory: data.eventCategory,
      eventSource: data.eventSource || null,
      metadata: data.metadata ? JSON.stringify(data.metadata) : null,
      ipAddress: data.ipAddress || null,
      userAgent: data.userAgent || null,
      sessionId: data.sessionId || null,
    });
  }

  async trackUserEvent(userId: string, eventName: string, category: string, metadata?: Record<string, any>) {
    return this.track({ userId, eventName, eventCategory: category, metadata });
  }

  async trackSystemEvent(eventName: string, metadata?: Record<string, any>) {
    return this.track({ eventName, eventCategory: 'SYSTEM', metadata });
  }

  async trackFeatureUsage(userId: string, feature: string, metadata?: Record<string, any>) {
    return this.track({ userId, eventName: `${feature}_USED`, eventCategory: 'PRODUCTIVITY', eventSource: feature, metadata: { feature, ...metadata } });
  }

  async trackConversion(userId: string, conversionType: string, metadata?: Record<string, any>) {
    return this.track({ userId, eventName: `${conversionType}_CONVERTED`, eventCategory: 'SUBSCRIPTION', metadata: { conversionType, ...metadata } });
  }
}
