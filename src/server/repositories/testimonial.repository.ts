import { BaseRepository } from './base.repository';
import { Testimonial, Prisma } from '@prisma/client';
import prisma from '../lib/prisma';

export class TestimonialRepository extends BaseRepository<Testimonial, Prisma.TestimonialUncheckedCreateInput, Prisma.TestimonialUncheckedUpdateInput> {
  constructor() {
    super(prisma, prisma.testimonial);
  }

  async findByUserId(userId: string) {
    return this.prisma.testimonial.findUnique({ where: { userId } });
  }

  async findByIdAndUser(id: string, userId: string) {
    return this.prisma.testimonial.findFirst({ where: { id, userId } });
  }

  async findAllPublic() {
    return this.prisma.testimonial.findMany({
      where: { status: 'APPROVED' },
      include: { user: { select: { profile: { select: { fullName: true, avatar: true } }, name: true, username: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findAllAdmin() {
    return this.prisma.testimonial.findMany({
      orderBy: { createdAt: 'desc' },
      include: { user: { select: { id: true, username: true, name: true, avatar: true } } },
    });
  }
}
