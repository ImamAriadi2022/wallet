import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { WishlistService } from '@/server/user/wishlist/WishlistService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';
import { UpdateWishlistSchema } from '@/shared/validators/wishlist/WishlistValidator';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    const { id } = await params;
    const service = new WishlistService();
    const item = await service.getById(id, user.id);
    if (!item) return NextResponse.json({ success: false, message: 'Wishlist item not found' }, { status: 404 });
    return NextResponse.json(successResponse(item, 'Wishlist item retrieved successfully'));
  } catch (error) {
    return handleError(error);
  }
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    const { id } = await params;
    const body = await req.json();
    const data = UpdateWishlistSchema.parse(body);
    const service = new WishlistService();
    const item = await service.update(id, user.id, data);
    if (!item) return NextResponse.json({ success: false, message: 'Wishlist item not found' }, { status: 404 });
    return NextResponse.json(successResponse(item, 'Wishlist item updated successfully'));
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    const { id } = await params;
    const service = new WishlistService();
    const item = await service.delete(id, user.id);
    if (!item) return NextResponse.json({ success: false, message: 'Wishlist item not found' }, { status: 404 });
    return NextResponse.json(successResponse(item, 'Wishlist item deleted successfully'));
  } catch (error) {
    return handleError(error);
  }
}
