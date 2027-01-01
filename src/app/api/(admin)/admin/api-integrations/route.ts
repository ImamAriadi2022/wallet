import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { adminGuard } from '@/server/shared/permissions/AdminGuard';
import { ApiIntegrationService } from '@/server/admin/system/ApiIntegrationService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';

const service = new ApiIntegrationService();

const ApiIntegrationSchema = z.object({
  id: z.string().optional(),
  slot: z.string().min(1),
  provider: z.string().min(1),
  name: z.string().min(1),
  apiKey: z.string().nullable().optional(),
  endpoint: z.string().nullable().optional(),
  isActive: z.boolean().optional(),
});

const ApiIntegrationArraySchema = z.object({
  integrations: z.array(ApiIntegrationSchema).min(1),
});

export async function GET(req: NextRequest) {
  try {
    const user = await authGuard(req);
    adminGuard(user);
    const items = await service.getAll();
    return NextResponse.json(successResponse(items, 'API integrations retrieved successfully'));
  } catch (error) {
    return handleError(error);
  }
}

export async function PUT(req: NextRequest) {
  try {
    const user = await authGuard(req);
    adminGuard(user);
    const body = await req.json();
    const data = ApiIntegrationArraySchema.parse(body);
    const items = await service.saveAll(data.integrations);
    return NextResponse.json(successResponse(items, 'API integrations updated successfully'));
  } catch (error) {
    return handleError(error);
  }
}
