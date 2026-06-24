import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { TestimonialService } from '@/server/services/testimonial.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';
import { TestimonialAdminUpdateSchema } from '@/server/validators/collaboration.validator';
import { NotFoundError } from '@/server/errors/app-error';

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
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
