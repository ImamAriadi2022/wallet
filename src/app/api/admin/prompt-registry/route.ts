import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { adminGuard } from '@/server/guards/admin.guard';
import { PromptRegistryService } from '@/server/services/prompt-registry.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';
import { PromptRegistrySchema } from '@/server/validators/ai-subscription.validator';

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
