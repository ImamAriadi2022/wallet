import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { TestimonialService } from '@/server/admin/campaigns/TestimonialService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';
import { TestimonialAdminUpdateSchema } from '@/server/user/teams/CollaborationValidator';
import { NotFoundError } from '@/server/shared/errors/AppError';

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await authGuard(req);
    const { id } = await params;
    const body = await req.json();
    const data = TestimonialAdminUpdateSchema.parse(body);
    const service = new TestimonialService();
    const testimonial = await service.updateStatus(id, data.status);
    if (!testimonial) throw new NotFoundError('Testimonial not found');
    return NextResponse.json(successResponse(testimonial, 'Testimonial status updated successfully'));
  } catch (error) {
    return handleError(error);
  }
}
