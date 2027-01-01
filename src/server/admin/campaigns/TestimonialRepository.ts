import { BaseRepository } from "@/server/shared/lib/BaseRepository";
import { Testimonial, Prisma } from '@prisma/client';
import prisma from "@/server/shared/database/Prisma";

export class TestimonialRepository extends BaseRepository<Testimonial, Prisma.TestimonialUncheckedCreateInput, Prisma.TestimonialUncheckedUpdateInput> {
  constructor() {
    super(prisma, prisma.testimonial);
  }

  private mapInput(data: any): any {
    if (!data) return data;
    const mapped = { ...data };
    
    const content = mapped.content || mapped.message || '';
    const rating = mapped.rating !== undefined ? mapped.rating : 5;
    const status = mapped.status || 'PENDING';
    const socialLink = mapped.socialLink || (mapped.socialMedia && mapped.socialMedia[0]?.url) || '';

    const dbInput: any = {
      rating,
      status,
      socialLink
    };
    if (mapped.userId) {
      dbInput.userId = mapped.userId;
    }

    const payload = {
      displayName: mapped.displayName || '',
      username: mapped.username || '',
      avatar: mapped.avatar || '',
      title: mapped.title || '',
      content,
      category: mapped.category || 'General Experience',
      socialMedia: mapped.socialMedia || [],
      identityPreferences: mapped.identityPreferences || {
        showFullName: true,
        showUsernameOnly: false,
        hideSocialMedia: false,
        showProfilePhoto: true,
        allowPublicDisplay: true
      },
      isFeatured: mapped.isFeatured || false,
      isSuccessStory: mapped.isSuccessStory || false,
      moderationNote: mapped.moderationNote || '',
      submittedAt: mapped.submittedAt || new Date().toISOString(),
      ...mapped
    };

    dbInput.message = JSON.stringify(payload);
    return dbInput;
  }

  private mapOutput(item: any): any {
    if (!item) return item;
    const mapped = { ...item } as any;
    
    mapped.displayName = item.user?.name || item.user?.profile?.fullName || 'User';
    mapped.username = item.user?.username || 'user';
    mapped.avatar = item.user?.avatar || item.user?.profile?.avatar || '';
    mapped.userId = item.user?.username || item.username || item.userId;
    mapped.title = '';
    mapped.content = item.message;
    mapped.category = 'General Experience';
    mapped.socialMedia = item.socialLink ? [{ platform: 'Link', username: 'Social', url: item.socialLink }] : [];
    mapped.identityPreferences = {
      showFullName: true,
      showUsernameOnly: false,
      hideSocialMedia: false,
      showProfilePhoto: true,
      allowPublicDisplay: true
    };
    mapped.isFeatured = false;
    mapped.isSuccessStory = false;
    mapped.moderationNote = '';
    mapped.submittedAt = item.createdAt;

    if (item.message) {
      try {
        const parsed = JSON.parse(item.message);
        if (parsed && typeof parsed === 'object') {
          Object.assign(mapped, parsed);
        }
      } catch (e) {
        mapped.content = item.message;
      }
    }
    
    if (item.user) {
      mapped.displayName = item.user.name || item.user.profile?.fullName || mapped.displayName;
      mapped.username = item.user.username || mapped.username;
      mapped.avatar = item.user.avatar || item.user.profile?.avatar || mapped.avatar;
    }
    
    return mapped;
  }

  override async create(data: any): Promise<any> {
    const mappedInput = this.mapInput(data);
    const result = await super.create(mappedInput);
    return this.mapOutput(result);
  }

  override async update(id: string | number, data: any): Promise<any> {
    const existing = await this.prisma.testimonial.findUnique({ where: { id: id as string } });
    let existingPayload: any = {};
    if (existing && existing.message) {
      try {
        const parsed = JSON.parse(existing.message);
        if (parsed && typeof parsed === 'object') {
          existingPayload = parsed;
        }
      } catch (e) {
        existingPayload.content = existing.message;
      }
    }

    const mapped = { ...data };
    const merged = { ...existingPayload, ...mapped };
    
    const rating = merged.rating !== undefined ? merged.rating : existing?.rating || 5;
    const status = merged.status || existing?.status || 'PENDING';
    const socialLink = merged.socialLink || (merged.socialMedia && merged.socialMedia[0]?.url) || existing?.socialLink || '';

    const dbInput: any = {
      rating,
      status,
      socialLink,
      message: JSON.stringify(merged)
    };

    const result = await super.update(id, dbInput);
    return this.mapOutput(result);
  }

  async findByUserId(userId: string) {
    const result = await this.prisma.testimonial.findUnique({ where: { userId } });
    return this.mapOutput(result);
  }

  async findByIdAndUser(id: string, userId: string) {
    const result = await this.prisma.testimonial.findFirst({ where: { id, userId } });
    return this.mapOutput(result);
  }

  async findAllPublic() {
    const results = await this.prisma.testimonial.findMany({
      where: { status: { in: ['APPROVED', 'PUBLISHED'] } },
      include: { user: { select: { profile: { select: { fullName: true, avatar: true } }, name: true, username: true } } },
      orderBy: { createdAt: 'desc' },
    });
    return results.map(item => this.mapOutput(item));
  }

  async findAllAdmin() {
    const results = await this.prisma.testimonial.findMany({
      orderBy: { createdAt: 'desc' },
      include: { user: { select: { id: true, username: true, name: true, avatar: true } } },
    });
    return results.map(item => this.mapOutput(item));
  }

  override async findMany(args?: any): Promise<any[]> {
    const results = await super.findMany(args);
    return results.map(item => this.mapOutput(item));
  }

  override async findFirst(args?: any): Promise<any | null> {
    const result = await super.findFirst(args);
    return this.mapOutput(result);
  }

  override async findUnique(args: any): Promise<any | null> {
    const result = await super.findUnique(args);
    return this.mapOutput(result);
  }
}
