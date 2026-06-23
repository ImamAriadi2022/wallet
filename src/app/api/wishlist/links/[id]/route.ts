import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { WishlistLinkService } from '@/server/services/wishlist-link.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';
import { WishlistLinkUpdateSchema } from '@/server/validators/travel-wishlist.validator';

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    const { id } = await params;
    const wishlistId = req.nextUrl.searchParams.get('wishlistId');
    if (!wishlistId) return NextResponse.json({ success: false, message: 'wishlistId query parameter is required' }, { status: 400 });
    const body = await req.json();
    const data = WishlistLinkUpdateSchema.parse(body);
    const service = new WishlistLinkService();
    const link = await service.update(id, wishlistId, user.id, data);
    if (!link) return NextResponse.json({ success: false, message: 'Link not found' }, { status: 404 });
    return NextResponse.json(successResponse(link, 'Link updated successfully'));
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    const { id } = await params;
    const wishlistId = req.nextUrl.searchParams.get('wishlistId');
    if (!wishlistId) return NextResponse.json({ success: false, message: 'wishlistId query parameter is required' }, { status: 400 });
    const service = new WishlistLinkService();
    const link = await service.delete(id, wishlistId, user.id);
    if (!link) return NextResponse.json({ success: false, message: 'Link not found' }, { status: 404 });
    return NextResponse.json(successResponse(link, 'Link deleted successfully'));
  } catch (error) {
    return handleError(error);
  }
}
