import { AnnouncementRepository } from "@/server/admin/campaigns/AnnouncementRepository";
import { AppError } from "@/server/shared/errors/AppError";
import prisma from "@/server/shared/database/Prisma";
import { NotificationService } from "@/server/user/notifications/NotificationService";

export class AnnouncementService {
  private repository: AnnouncementRepository;

  constructor() {
    this.repository = new AnnouncementRepository();
  }

  async getAll() {
    return this.repository.findMany({ orderBy: { createdAt: 'desc' } });
  }

  async getActive() {
    return this.repository.findActive();
  }

  async getById(id: string) {
    const announcement = await this.repository.findUnique({ where: { id } });
    if (!announcement) throw new AppError(404, 'Announcement not found');
    return announcement;
  }

  async create(data: any) {
    const announcement = await this.repository.create(data);
    await this.broadcastToUsers(announcement.id);
    return announcement;
  }

  async update(id: string, data: any) {
    const announcement = await this.repository.findUnique({ where: { id } });
    if (!announcement) throw new AppError(404, 'Announcement not found');
    const updated = await this.repository.update(id, data);
    const now = new Date();
    if (
      data.isActive === true &&
      (!updated.startDate || updated.startDate <= now) &&
      (!updated.endDate || updated.endDate >= now)
    ) {
      await this.broadcastToUsers(updated.id);
    }
    return updated;
  }

  async delete(id: string) {
    const announcement = await this.repository.findUnique({ where: { id } });
    if (!announcement) throw new AppError(404, 'Announcement not found');
    return this.repository.delete(id);
  }

  async broadcastToUsers(announcementId: string): Promise<void> {
    const announcement = await this.getById(announcementId);
    if (!announcement.isActive) return;
    const now = new Date();
    if (announcement.startDate && now < announcement.startDate) return;
    if (announcement.endDate && now > announcement.endDate) return;

    const users = await prisma.user.findMany({
      where: {
        notificationPreference: {
          enableAnnouncements: true,
        },
      },
      select: { id: true },
    });

    const notifService = new NotificationService();
    for (const user of users) {
      await notifService.create({
        userId: user.id,
        type: 'SYSTEM',
        category: 'SYSTEM',
        priority: announcement.priority,
        title: announcement.title,
        message: announcement.content.substring(0, 200),
        metadata: JSON.stringify({ announcementId }),
      });
    }
  }

  async getReadAnalytics(announcementId: string) {
    const announcement = await this.getById(announcementId);
    const totalUsers = await prisma.user.count();
    const reads = await prisma.announcementRead.findMany({
      where: { announcementId },
      orderBy: { readAt: 'desc' },
    });
    const readCount = reads.length;
    const readRate = totalUsers > 0 ? parseFloat(((readCount / totalUsers) * 100).toFixed(1)) : 0;

    return {
      announcementId,
      title: announcement.title,
      totalUsers,
      readCount,
      readRate,
      unreadCount: totalUsers - readCount,
      reads: reads.map(r => ({
        userId: r.userId,
        readAt: r.readAt,
      })),
    };
  }

  async getAllReadAnalytics() {
    const announcements = await this.getAll();
    const results = await Promise.all(
      announcements.map(a => this.getReadAnalytics(a.id))
    );
    return results;
  }
}
