import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { SurveyService } from '@/server/admin/campaigns/SurveyService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await authGuard(req);
    const { id } = await params;
    const service = new SurveyService();
    const result = await service.deleteSubmission(id);
    return NextResponse.json(successResponse(result, 'Submission deleted successfully'));
  } catch (error) {
    return handleError(error);
  }
}
