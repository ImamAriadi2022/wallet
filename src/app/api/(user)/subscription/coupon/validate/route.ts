import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { CouponService } from '@/server/admin/settings/CouponService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';
import { CouponValidateSchema } from '@/server/shared/validators/AISubscriptionValidator';

export async function POST(req: NextRequest) {
  try {
    await authGuard(req);
    const body = await req.json();
    const data = CouponValidateSchema.parse(body);
    const service = new CouponService();
    const coupon = await service.validateCode(data.code);
    if (!coupon) return NextResponse.json({ success: false, message: 'Coupon not found' }, { status: 404 });
    return NextResponse.json(successResponse(coupon, 'Coupon validated successfully'));
  } catch (error) {
    return handleError(error);
  }
}
