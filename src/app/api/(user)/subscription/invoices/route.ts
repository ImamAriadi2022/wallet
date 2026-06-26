import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { InvoiceService } from '@/server/user/billing/InvoiceService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';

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
