import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { adminGuard } from '@/server/guards/admin.guard';
import { CouponService } from '@/server/services/coupon.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';
import { CouponSchema } from '@/server/validators/ai-subscription.validator';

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
