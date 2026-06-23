import { InvoiceRepository } from '../repositories/invoice.repository';
import { AppError } from '../errors/app-error';
import prisma from '../lib/prisma';

export class InvoiceService {
  private repository: InvoiceRepository;

  constructor() {
    this.repository = new InvoiceRepository();
  }

  async getByUserId(userId: string) {
    return this.repository.findByUserId(userId);
  }

  async getAll() {
    return this.repository.findAllWithUserAndSubscription();
  }

  async createInvoice(data: { userId: string; subscriptionId: string; amount: number; status?: string; paymentMethod?: string }) {
    const count = await prisma.invoice.count();
    const invoiceNumber = `INV-${String(count + 1).padStart(6, '0')}`;
    return this.repository.create({
      ...data,
      invoiceNumber,
      status: data.status || 'PENDING',
      paymentMethod: data.paymentMethod || 'MANUAL',
    });
  }
}
