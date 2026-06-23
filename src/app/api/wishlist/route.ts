import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { WishlistService } from '@/server/services/wishlist.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';
import { WishlistSchema } from '@/server/validators/travel-wishlist.validator';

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
    const data = WishlistSchema.parse(body);
    const service = new WishlistService();
    const item = await service.create(user.id, data);
    return NextResponse.json(successResponse(item, 'Wishlist item created successfully'), { status: 201 });
  } catch (error) {
    return handleError(error);
  }
}
