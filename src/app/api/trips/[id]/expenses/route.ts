import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { TripService } from '@/server/user/travel/TripService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';
import { z } from 'zod';
import { NotFoundError } from '@/server/shared/errors/AppError';

const ExpenseSchema = z.object({
  amount: z.number().min(0, 'Amount must be non-negative'),
});

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    const { id } = await params;
    const body = await req.json();
    const { amount } = ExpenseSchema.parse(body);
    const service = new TripService();
    const trip = await service.addExpense(id, user.id, amount);
    if (!trip) throw new NotFoundError('Trip not found');
    return NextResponse.json(successResponse(trip, 'Trip expense added successfully'));
  } catch (error) {
    return handleError(error);
  }
}
