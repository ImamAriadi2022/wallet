import { NextResponse } from 'next/server';
import { TestimonialService } from '@/server/admin/campaigns/TestimonialService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';

export async function GET() {
  try {
    const service = new TestimonialService();
    const testimonials = await service.getPublic();
    return NextResponse.json(successResponse(testimonials, 'Public testimonials retrieved successfully'));
  } catch (error) {
    return handleError(error);
  }
}
