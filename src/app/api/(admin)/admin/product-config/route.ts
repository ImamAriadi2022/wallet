import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { adminGuard } from '@/server/shared/permissions/AdminGuard';
import { ProductConfigService } from '@/server/admin/system/ProductConfigService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';

const service = new ProductConfigService();

const ProductConfigSchema = z.object({
  maintenanceMode: z.boolean().optional(),
  registrationEnabled: z.boolean().optional(),
  billingEnabled: z.boolean().optional(),
  aiEnabled: z.boolean().optional(),
  publicSharingEnabled: z.boolean().optional(),
  teamsEnabled: z.boolean().optional(),
  travelEnabled: z.boolean().optional(),
  goalsEnabled: z.boolean().optional(),
  aiGeminiEndpoint: z.string().optional(),
  aiGeminiKey: z.string().optional(),
  aiDeepseekEndpoint: z.string().optional(),
  aiDeepseekKey: z.string().optional(),
  aiGrokEndpoint: z.string().optional(),
  aiGrokKey: z.string().optional(),
});

export async function GET(req: NextRequest) {
  try {
    const user = await authGuard(req);
    adminGuard(user);
    const config = await service.getConfig();
    return NextResponse.json(successResponse(config, 'Product configuration retrieved successfully'));
  } catch (error) {
    return handleError(error);
  }
}

export async function PUT(req: NextRequest) {
  try {
    const user = await authGuard(req);
    adminGuard(user);
    const body = await req.json();
    const patch = ProductConfigSchema.parse(body);
    const config = await service.updateConfig(patch);
    return NextResponse.json(successResponse(config, 'Product configuration updated successfully'));
  } catch (error) {
    return handleError(error);
  }
}
