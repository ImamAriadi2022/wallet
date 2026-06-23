import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { adminGuard } from '@/server/guards/admin.guard';
import { TestimonialService } from '@/server/services/testimonial.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';
import { TestimonialSchema } from '@/server/validators/collaboration.validator';

export async function GET(req: NextRequest) {
  try {
    const user = await authGuard(req);
    const isAdmin = user.roles.includes('ADMIN');
    const service = new TestimonialService();
    if (isAdmin) {
      const testimonials = await service.getAllAdmin();
      return NextResponse.json(successResponse(testimonials, 'All testimonials retrieved'));
    }
    const testimonial = await service.getMyTestimonial(user.id);
    return NextResponse.json(successResponse(testimonial, 'My testimonial retrieved'));
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await authGuard(req);
    const body = await req.json();
    const data = TestimonialSchema.parse(body);
    const service = new TestimonialService();
    const testimonial = await service.create(user.id, data);
    return NextResponse.json(successResponse(testimonial, 'Testimonial submitted successfully'), { status: 201 });
  } catch (error) {
    return handleError(error);
  }
}
