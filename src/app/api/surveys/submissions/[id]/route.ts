import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { SurveyService } from '@/server/services/survey.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    const { id } = await params;
    const service = new SurveyService();
    const result = await service.deleteSubmission(id);
    return NextResponse.json(successResponse(result, 'Submission deleted successfully'));
  } catch (error) {
    return handleError(error);
  }
}
