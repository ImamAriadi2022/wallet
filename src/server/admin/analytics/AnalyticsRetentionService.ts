import prisma from "@/server/shared/database/Prisma";

export class AnalyticsRetentionService {
  private archiveAfterDays = 90;
  private deleteAfterDays = 180;

  async getCleanupCandidates(type: 'archive' | 'delete') {
    const days = type === 'archive' ? this.archiveAfterDays : this.deleteAfterDays;
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);

    return prisma.analyticsEvent.findMany({
      where: { createdAt: { lt: cutoff } },
      select: { id: true, createdAt: true, eventName: true, eventCategory: true },
      orderBy: { createdAt: 'asc' },
      take: 1000,
    });
  }

  async getRetentionStats() {
    const total = await prisma.analyticsEvent.count();
    const archiveCutoff = new Date();
    archiveCutoff.setDate(archiveCutoff.getDate() - this.archiveAfterDays);
    const deleteCutoff = new Date();
    deleteCutoff.setDate(deleteCutoff.getDate() - this.deleteAfterDays);

    const [archivable, deletable, lastEvent] = await Promise.all([
      prisma.analyticsEvent.count({ where: { createdAt: { lt: archiveCutoff } } }),
      prisma.analyticsEvent.count({ where: { createdAt: { lt: deleteCutoff } } }),
      prisma.analyticsEvent.findFirst({ orderBy: { createdAt: 'desc' }, select: { createdAt: true } }),
    ]);

    return {
      totalEvents: total,
      archivableEvents: archivable,
      deletableEvents: deletable,
      archiveAfterDays: this.archiveAfterDays,
      deleteAfterDays: this.deleteAfterDays,
      archiveThresholdDate: archiveCutoff.toISOString(),
      deleteThresholdDate: deleteCutoff.toISOString(),
      newestEvent: lastEvent?.createdAt.toISOString() || null,
    };
  }

  async archiveOldEvents() {
    const candidates = await this.getCleanupCandidates('archive');
    // Mark as archived in metadata
    let archived = 0;
    for (const event of candidates) {
      await prisma.analyticsEvent.update({
        where: { id: event.id },
        data: { metadata: JSON.stringify({ ...(event as any).metadata ? JSON.parse((event as any).metadata) : {}, archived: true, archivedAt: new Date().toISOString() }) },
      });
      archived++;
    }
    return { archived };
  }

  async deleteArchivedEvents() {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - this.deleteAfterDays);

    // Delete events that have been archived or are past the delete threshold
    const result = await prisma.analyticsEvent.deleteMany({
      where: {
        createdAt: { lt: cutoff },
      },
    });
    return { deleted: result.count };
  }

  async runLifecycle() {
    const stats = await this.getRetentionStats();
    console.log('[AnalyticsRetention] Lifecycle stats:', JSON.stringify(stats));

    const archived = await this.archiveOldEvents();
    console.log(`[AnalyticsRetention] Archived ${archived.archived} events`);

    const deleted = await this.deleteArchivedEvents();
    console.log(`[AnalyticsRetention] Deleted ${deleted.deleted} events`);

    return { stats, archived, deleted };
  }

  private lifecycleTimer: NodeJS.Timeout | null = null;

  startScheduler(intervalMs = 86400000) {
    if (this.lifecycleTimer) return;
    this.lifecycleTimer = setInterval(() => {
      this.runLifecycle().catch(err => console.error('[AnalyticsRetention] Lifecycle error:', err));
    }, intervalMs);
    console.log(`[AnalyticsRetention] Scheduler started with interval ${intervalMs}ms`);
  }

  stopScheduler() {
    if (this.lifecycleTimer) {
      clearInterval(this.lifecycleTimer);
      this.lifecycleTimer = null;
      console.log('[AnalyticsRetention] Scheduler stopped');
    }
  }
}
