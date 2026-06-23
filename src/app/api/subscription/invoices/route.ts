import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { InvoiceService } from '@/server/services/invoice.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';

export async function GET(req: NextRequest) {
  try {
    const user = await authGuard(req);
    const service = new InvoiceService();
    const invoices = await service.getByUserId(user.id);
    return NextResponse.json(successResponse(invoices, 'Invoices retrieved successfully'));
  } catch (error) {
    return handleError(error);
  }
}
