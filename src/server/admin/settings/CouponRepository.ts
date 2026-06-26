import { BaseRepository } from "@/server/shared/lib/BaseRepository";
import { Coupon, Prisma } from '@prisma/client';
import prisma from "@/server/shared/database/Prisma";

export class CouponRepository extends BaseRepository<Coupon, Prisma.CouponUncheckedCreateInput, Prisma.CouponUncheckedUpdateInput> {
  constructor() {
    super(prisma, prisma.coupon);
  }

  async findByCode(code: string) {
    return this.prisma.coupon.findUnique({ where: { code } });
  }
}
