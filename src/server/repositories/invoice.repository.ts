import { BaseRepository } from './base.repository';
import { Invoice, Prisma } from '@prisma/client';
import prisma from '../lib/prisma';

export class InvoiceRepository extends BaseRepository<Invoice, Prisma.InvoiceUncheckedCreateInput, Prisma.InvoiceUncheckedUpdateInput> {
  constructor() {
    super(prisma, prisma.invoice);
  }

  async findByUserId(userId: string) {
    return this.prisma.invoice.findMany({
      where: { userId },
      include: { subscription: { include: { plan: true } } },
      orderBy: { issuedAt: 'desc' },
    });
  }

  async findAllWithUserAndSubscription() {
    return this.prisma.invoice.findMany({
      include: { user: true, subscription: { include: { plan: true } } },
      orderBy: { issuedAt: 'desc' },
    });
  }
}
