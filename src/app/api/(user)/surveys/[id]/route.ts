import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { adminGuard } from '@/server/shared/permissions/AdminGuard';
import { SurveyService } from '@/server/admin/campaigns/SurveyService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';
import { SurveyUpdateSchema } from '@/server/user/teams/CollaborationValidator';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await authGuard(req);
    const { id } = await params;
    const service = new SurveyService();
    const survey = await service.getById(id);
    if (!survey) return NextResponse.json({ success: false, message: 'Survey not found' }, { status: 404 });
    return NextResponse.json(successResponse(survey, 'Survey retrieved successfully'));
  } catch (error) {
    return handleError(error);
  }
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    adminGuard(user);
    const { id } = await params;
    const body = await req.json();
    const data = SurveyUpdateSchema.parse(body);
    const service = new SurveyService();
    const survey = await service.update(id, data);
    if (!survey) return NextResponse.json({ success: false, message: 'Survey not found' }, { status: 404 });
    return NextResponse.json(successResponse(survey, 'Survey updated successfully'));
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    adminGuard(user);
    const { id } = await params;
    const service = new SurveyService();
    const survey = await service.delete(id);
    if (!survey) return NextResponse.json({ success: false, message: 'Survey not found' }, { status: 404 });
    return NextResponse.json(successResponse(survey, 'Survey deleted successfully'));
  } catch (error) {
    return handleError(error);
  }
}
