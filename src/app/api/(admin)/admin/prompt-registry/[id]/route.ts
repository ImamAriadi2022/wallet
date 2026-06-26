import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { adminGuard } from '@/server/shared/permissions/AdminGuard';
import { PromptRegistryService } from '@/server/admin/system/PromptRegistryService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';
import { PromptRegistryUpdateSchema } from '@/server/shared/validators/AISubscriptionValidator';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    adminGuard(user);
    const { id } = await params;
    const service = new PromptRegistryService();
    const prompt = await service.getById(id);
    if (!prompt) return NextResponse.json({ success: false, message: 'Prompt not found' }, { status: 404 });
    return NextResponse.json(successResponse(prompt, 'Prompt retrieved successfully'));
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
    const data = PromptRegistryUpdateSchema.parse(body);
    const service = new PromptRegistryService();
    const prompt = await service.update(id, data);
    if (!prompt) return NextResponse.json({ success: false, message: 'Prompt not found' }, { status: 404 });
    return NextResponse.json(successResponse(prompt, 'Prompt updated successfully'));
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    adminGuard(user);
    const { id } = await params;
    const service = new PromptRegistryService();
    const prompt = await service.delete(id);
    if (!prompt) return NextResponse.json({ success: false, message: 'Prompt not found' }, { status: 404 });
    return NextResponse.json(successResponse(prompt, 'Prompt deleted successfully'));
  } catch (error) {
    return handleError(error);
  }
}
