import prisma from "@/server/shared/database/Prisma";

interface QueuedEvent {
  userId?: string | null;
  eventName: string;
  eventCategory: string;
  eventSource?: string | null;
  metadata?: any;
  ipAddress?: string | null;
  userAgent?: string | null;
  sessionId?: string | null;
}

export class AnalyticsBatchService {
  private queue: QueuedEvent[] = [];
  private batchSize = 50;
  private flushIntervalMs = 5000;
  private timer: NodeJS.Timeout | null = null;
  private processing = false;

  constructor() {
    this.start();
  }

  enqueue(event: QueuedEvent) {
    this.queue.push(event);
    if (this.queue.length >= this.batchSize) {
      this.flush();
    }
  }

  private start() {
    if (this.timer) return;
    this.timer = setInterval(() => this.flush(), this.flushIntervalMs);
  }

  stop() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  async flush(): Promise<number> {
    if (this.processing || this.queue.length === 0) return 0;

    this.processing = true;
    const batch = this.queue.splice(0, this.batchSize);

    try {
      await prisma.analyticsEvent.createMany({
        data: batch.map(e => ({
          userId: e.userId || null,
          eventName: e.eventName,
          eventCategory: e.eventCategory,
          eventSource: e.eventSource || null,
          metadata: e.metadata ? JSON.stringify(e.metadata) : null,
          ipAddress: e.ipAddress || null,
          userAgent: e.userAgent || null,
          sessionId: e.sessionId || null,
        })),
      });
      return batch.length;
    } catch (error) {
      this.queue.unshift(...batch);
      console.error('[AnalyticsBatch] Flush failed:', error);
      return 0;
    } finally {
      this.processing = false;
    }
  }

  getQueueLength(): number {
    return this.queue.length;
  }

  getStats() {
    return {
      queued: this.queue.length,
      batchSize: this.batchSize,
      flushIntervalMs: this.flushIntervalMs,
    };
  }
}

export const analyticsBatchService = new AnalyticsBatchService();
