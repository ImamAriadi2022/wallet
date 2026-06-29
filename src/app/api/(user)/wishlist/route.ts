import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { WishlistService } from '@/server/user/wishlist/WishlistService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';
import { CreateWishlistSchema } from '@/shared/validators/wishlist/WishlistValidator';

export async function GET(req: NextRequest) {
  try {
    const user = await authGuard(req);
    const service = new WishlistService();
    const items = await service.getAll(user.id);
    return NextResponse.json(successResponse(items, 'Wishlist retrieved successfully'));
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await authGuard(req);
    const body = await req.json();
    const data = CreateWishlistSchema.parse(body);
    const service = new WishlistService();
    const item = await service.create(user.id, data);
    return NextResponse.json(successResponse(item, 'Wishlist item created successfully'), { status: 201 });
  } catch (error) {
    return handleError(error);
  }
}
