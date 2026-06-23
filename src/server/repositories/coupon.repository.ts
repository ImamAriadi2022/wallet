import { BaseRepository } from './base.repository';
import { Coupon, Prisma } from '@prisma/client';
import prisma from '../lib/prisma';

export class CouponRepository extends BaseRepository<Coupon, Prisma.CouponUncheckedCreateInput, Prisma.CouponUncheckedUpdateInput> {
  constructor() {
    super(prisma, prisma.coupon);
  }

  async findByCode(code: string) {
    return this.prisma.coupon.findUnique({ where: { code } });
  }
}
