import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { WishlistService } from '@/server/services/wishlist.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';
import { WishlistSavingSchema } from '@/server/validators/travel-wishlist.validator';

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    const { id } = await params;
    const body = await req.json();
    const { amount, accountId } = WishlistSavingSchema.parse(body);
    const service = new WishlistService();
    const item = await service.save(id, user.id, amount, accountId);
    return NextResponse.json(successResponse(item, 'Wishlist saving successful'), { status: 200 });
  } catch (error) {
    return handleError(error);
  }
}
