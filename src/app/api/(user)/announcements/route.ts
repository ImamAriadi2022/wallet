import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { AnnouncementService } from '@/server/admin/campaigns/AnnouncementService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';

const service = new AnnouncementService();

export async function GET(req: NextRequest) {
  try {
    await authGuard(req);
    const result = await service.getAll();
    return NextResponse.json(successResponse(result));
  } catch (error) {
    return handleError(error);
  }
}
