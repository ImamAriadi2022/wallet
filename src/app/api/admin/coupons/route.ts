import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { adminGuard } from '@/server/shared/permissions/AdminGuard';
import { CouponService } from '@/server/admin/settings/CouponService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';
import { CouponSchema } from '@/server/shared/validators/AISubscriptionValidator';

export async function GET(req: NextRequest) {
  try {
    const user = await authGuard(req);
    adminGuard(user);
    const service = new CouponService();
    const coupons = await service.getAll();
    return NextResponse.json(successResponse(coupons, 'Coupons retrieved successfully'));
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await authGuard(req);
    adminGuard(user);
    const body = await req.json();
    const data = CouponSchema.parse(body);
    const service = new CouponService();
    const coupon = await service.create(data);
    return NextResponse.json(successResponse(coupon, 'Coupon created successfully'), { status: 201 });
  } catch (error) {
    return handleError(error);
  }
}
