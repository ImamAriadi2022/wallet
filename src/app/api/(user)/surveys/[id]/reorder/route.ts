import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { SurveyService } from '@/server/admin/campaigns/SurveyService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';
import { z } from 'zod';

const ReorderSchema = z.object({
  questions: z.array(z.object({
    id: z.string(),
    order: z.number().int().min(0),
  })),
});

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await authGuard(req);
    const { id } = await params;
    const body = await req.json();
    const data = ReorderSchema.parse(body);
    const service = new SurveyService();
    const result = await service.reorderQuestions(id, data.questions);
    return NextResponse.json(successResponse(result, 'Questions reordered successfully'));
  } catch (error) {
    return handleError(error);
  }
}
