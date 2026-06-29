import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { WishlistService } from '@/server/user/wishlist/WishlistService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';
import { WishlistSavingSchema } from '@/shared/validators/wishlist/WishlistValidator';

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
