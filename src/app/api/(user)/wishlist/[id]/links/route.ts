import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { WishlistLinkService } from '@/server/user/wishlist/WishlistLinkService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';
import { WishlistLinkSchema } from '@/shared/validators/wishlist/WishlistValidator';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    const { id } = await params;
    const service = new WishlistLinkService();
    const links = await service.getAllByWishlist(id, user.id);
    return NextResponse.json(successResponse(links, 'Links retrieved successfully'));
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    const { id } = await params;
    const body = await req.json();
    const data = WishlistLinkSchema.parse(body);
    const service = new WishlistLinkService();
    const link = await service.create(id, user.id, data);
    return NextResponse.json(successResponse(link, 'Link created successfully'), { status: 201 });
  } catch (error) {
    return handleError(error);
  }
}
