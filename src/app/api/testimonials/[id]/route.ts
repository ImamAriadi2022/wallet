import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { TestimonialService } from '@/server/admin/campaigns/TestimonialService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';
import { TestimonialUpdateSchema, TestimonialAdminUpdateSchema } from '@/server/user/teams/CollaborationValidator';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    const { id } = await params;
    const service = new TestimonialService();
    const testimonial = await service.getById(id, user.id);
    if (!testimonial) return NextResponse.json({ success: false, message: 'Testimonial not found' }, { status: 404 });
    return NextResponse.json(successResponse(testimonial, 'Testimonial retrieved successfully'));
  } catch (error) {
    return handleError(error);
  }
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    const { id } = await params;
    const body = await req.json();
    const service = new TestimonialService();
    const isAdmin = user.roles.includes('ADMIN');

    if (isAdmin && body.status) {
      const data = TestimonialAdminUpdateSchema.parse(body);
      const testimonial = await service.updateStatus(id, data.status);
      if (!testimonial) return NextResponse.json({ success: false, message: 'Testimonial not found' }, { status: 404 });
      return NextResponse.json(successResponse(testimonial, 'Testimonial status updated'));
    }

    const data = TestimonialUpdateSchema.parse(body);
    const testimonial = await service.update(id, user.id, data);
    if (!testimonial) return NextResponse.json({ success: false, message: 'Testimonial not found' }, { status: 404 });
    return NextResponse.json(successResponse(testimonial, 'Testimonial updated successfully'));
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    const { id } = await params;
    const service = new TestimonialService();
    const testimonial = await service.delete(id, user.id);
    if (!testimonial) return NextResponse.json({ success: false, message: 'Testimonial not found' }, { status: 404 });
    return NextResponse.json(successResponse(testimonial, 'Testimonial deleted successfully'));
  } catch (error) {
    return handleError(error);
  }
}
