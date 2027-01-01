import { NextResponse } from 'next/server';
import { ApiIntegrationService } from '@/server/admin/system/ApiIntegrationService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';

const service = new ApiIntegrationService();

export async function GET() {
  try {
    const config = await service.getConfig();
    return NextResponse.json(successResponse(config, 'API integrations retrieved successfully'));
  } catch (error) {
    return handleError(error);
  }
}
