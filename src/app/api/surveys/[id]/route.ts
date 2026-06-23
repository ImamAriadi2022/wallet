import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { adminGuard } from '@/server/guards/admin.guard';
import { SurveyService } from '@/server/services/survey.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';
import { SurveyUpdateSchema } from '@/server/validators/collaboration.validator';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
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
