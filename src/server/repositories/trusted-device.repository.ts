import { BaseRepository } from './base.repository';
import { TrustedDevice, Prisma } from '@prisma/client';
import prisma from '../lib/prisma';

export class TrustedDeviceRepository extends BaseRepository<TrustedDevice, Prisma.TrustedDeviceUncheckedCreateInput, Prisma.TrustedDeviceUncheckedUpdateInput> {
  constructor() {
    super(prisma, prisma.trustedDevice);
  }

  async findByFingerprint(deviceFingerprint: string): Promise<TrustedDevice | null> {
    return this.prisma.trustedDevice.findUnique({
      where: { deviceFingerprint },
    });
  }
}
