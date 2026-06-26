import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { adminGuard } from '@/server/shared/permissions/AdminGuard';
import { PromptRegistryService } from '@/server/admin/system/PromptRegistryService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';
import { PromptRegistrySchema } from '@/server/shared/validators/AISubscriptionValidator';

export async function GET(req: NextRequest) {
  try {
    const user = await authGuard(req);
    adminGuard(user);
    const service = new PromptRegistryService();
    const prompts = await service.getAll();
    return NextResponse.json(successResponse(prompts, 'Prompt registry retrieved successfully'));
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await authGuard(req);
    adminGuard(user);
    const body = await req.json();
    const data = PromptRegistrySchema.parse(body);
    const service = new PromptRegistryService();
    const prompt = await service.create(data);
    return NextResponse.json(successResponse(prompt, 'Prompt created successfully'), { status: 201 });
  } catch (error) {
    return handleError(error);
  }
}
