import { NextResponse } from 'next/server';
import { TestimonialService } from '@/server/services/testimonial.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';

export async function GET() {
  try {
    const service = new TestimonialService();
    const testimonials = await service.getPublic();
    return NextResponse.json(successResponse(testimonials, 'Public testimonials retrieved successfully'));
  } catch (error) {
    return handleError(error);
  }
}
