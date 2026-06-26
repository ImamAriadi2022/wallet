import { NextResponse } from 'next/server';
import { AnnouncementService } from '@/server/admin/campaigns/AnnouncementService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';

const service = new AnnouncementService();

export async function GET() {
  try {
    const result = await service.getActive();
    return NextResponse.json(successResponse(result));
  } catch (error) {
    return handleError(error);
  }
}
