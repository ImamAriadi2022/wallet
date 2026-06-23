import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { CouponService } from '@/server/services/coupon.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';
import { CouponValidateSchema } from '@/server/validators/ai-subscription.validator';

export async function POST(req: NextRequest) {
  try {
    const user = await authGuard(req);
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
