import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { adminGuard } from '@/server/guards/admin.guard';
import { FeedbackService } from '@/server/services/feedback.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';

const service = new FeedbackService();

export async function GET(req: NextRequest) {
  try {
    const user = await authGuard(req);
    adminGuard(user);
    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = parseInt(searchParams.get('limit') || '20', 10);
    const result = await service.getAllAdmin();
    return NextResponse.json(successResponse({ data: result, page, limit }));
  } catch (error) {
    return handleError(error);
  }
}
