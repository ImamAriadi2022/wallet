import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { TestimonialService } from '@/server/admin/campaigns/TestimonialService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';
import { TestimonialSchema } from '@/server/user/teams/CollaborationValidator';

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
    const publicTestimonials = await service.getPublic();
    const combined = [];
    if (testimonial) {
      combined.push(testimonial);
    }
    for (const t of publicTestimonials) {
      if (!testimonial || t.id !== testimonial.id) {
        combined.push(t);
      }
    }
    return NextResponse.json(successResponse(combined, 'Testimonials retrieved'));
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
