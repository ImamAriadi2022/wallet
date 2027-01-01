import { NextRequest, NextResponse } from 'next/server';
import { ProductConfigService } from '@/server/admin/system/ProductConfigService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';

const service = new ProductConfigService();

export async function GET(_req: NextRequest) {
  try {
    const config = await service.getConfig();
    return NextResponse.json(successResponse(config, 'Product configuration retrieved successfully'));
  } catch (error) {
    return handleError(error);
  }
}
