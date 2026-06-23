import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { adminGuard } from '@/server/guards/admin.guard';
import { FeedbackService } from '@/server/services/feedback.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';
import { FeedbackUpdateSchema, FeedbackAdminUpdateSchema } from '@/server/validators/collaboration.validator';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    const { id } = await params;
    const service = new FeedbackService();
    const isAdmin = user.roles.includes('ADMIN');
    const feedback = isAdmin ? await service.getByIdAdmin(id) : await service.getById(id, user.id);
    if (!feedback) return NextResponse.json({ success: false, message: 'Feedback not found' }, { status: 404 });
    return NextResponse.json(successResponse(feedback, 'Feedback retrieved successfully'));
  } catch (error) {
    return handleError(error);
  }
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    const { id } = await params;
    const body = await req.json();
    const service = new FeedbackService();
    const isAdmin = user.roles.includes('ADMIN');

    if (isAdmin) {
      const data = FeedbackAdminUpdateSchema.parse(body);
      const feedback = await service.updateAdmin(id, data);
      if (!feedback) return NextResponse.json({ success: false, message: 'Feedback not found' }, { status: 404 });
      return NextResponse.json(successResponse(feedback, 'Feedback updated successfully'));
    }

    const data = FeedbackUpdateSchema.parse(body);
    const feedback = await service.update(id, user.id, data);
    if (!feedback) return NextResponse.json({ success: false, message: 'Feedback not found' }, { status: 404 });
    return NextResponse.json(successResponse(feedback, 'Feedback updated successfully'));
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    const { id } = await params;
    const service = new FeedbackService();
    const feedback = await service.delete(id, user.id);
    if (!feedback) return NextResponse.json({ success: false, message: 'Feedback not found' }, { status: 404 });
    return NextResponse.json(successResponse(feedback, 'Feedback deleted successfully'));
  } catch (error) {
    return handleError(error);
  }
}
