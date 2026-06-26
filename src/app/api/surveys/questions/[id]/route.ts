import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { adminGuard } from '@/server/shared/permissions/AdminGuard';
import { SurveyService } from '@/server/admin/campaigns/SurveyService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';
import { SurveyQuestionUpdateSchema } from '@/server/user/teams/CollaborationValidator';

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    adminGuard(user);
    const { id } = await params;
    const surveyId = req.nextUrl.searchParams.get('surveyId');
    if (!surveyId) return NextResponse.json({ success: false, message: 'surveyId query parameter is required' }, { status: 400 });
    const body = await req.json();
    const data = SurveyQuestionUpdateSchema.parse(body);
    const service = new SurveyService();
    const question = await service.updateQuestion(id, surveyId, data);
    if (!question) return NextResponse.json({ success: false, message: 'Question not found' }, { status: 404 });
    return NextResponse.json(successResponse(question, 'Question updated successfully'));
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    adminGuard(user);
    const { id } = await params;
    const surveyId = req.nextUrl.searchParams.get('surveyId');
    if (!surveyId) return NextResponse.json({ success: false, message: 'surveyId query parameter is required' }, { status: 400 });
    const service = new SurveyService();
    const question = await service.deleteQuestion(id, surveyId);
    if (!question) return NextResponse.json({ success: false, message: 'Question not found' }, { status: 404 });
    return NextResponse.json(successResponse(question, 'Question deleted successfully'));
  } catch (error) {
    return handleError(error);
  }
}
