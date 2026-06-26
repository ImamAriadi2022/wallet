import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { adminGuard } from '@/server/shared/permissions/AdminGuard';
import { CouponService } from '@/server/admin/settings/CouponService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';
import { CouponUpdateSchema } from '@/server/shared/validators/AISubscriptionValidator';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    adminGuard(user);
    const { id } = await params;
    const service = new CouponService();
    const coupon = await service.getById(id);
    if (!coupon) return NextResponse.json({ success: false, message: 'Coupon not found' }, { status: 404 });
    return NextResponse.json(successResponse(coupon, 'Coupon retrieved successfully'));
  } catch (error) {
    return handleError(error);
  }
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    adminGuard(user);
    const { id } = await params;
    const body = await req.json();
    const data = CouponUpdateSchema.parse(body);
    const service = new CouponService();
    const coupon = await service.update(id, data);
    if (!coupon) return NextResponse.json({ success: false, message: 'Coupon not found' }, { status: 404 });
    return NextResponse.json(successResponse(coupon, 'Coupon updated successfully'));
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    adminGuard(user);
    const { id } = await params;
    const service = new CouponService();
    const coupon = await service.delete(id);
    if (!coupon) return NextResponse.json({ success: false, message: 'Coupon not found' }, { status: 404 });
    return NextResponse.json(successResponse(coupon, 'Coupon deleted successfully'));
  } catch (error) {
    return handleError(error);
  }
}
