import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { SessionRepository } from '@/server/shared/auth/SessionRepository';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';

export async function GET(req: NextRequest) {
  try {
    const authenticatedUser = await authGuard(req);
    const sessionRepo = new SessionRepository();
    const sessions = await sessionRepo.findActiveByUserId(authenticatedUser.id);

    const history = sessions.map((s) => ({
      id: s.id,
      timestamp: s.createdAt.toISOString(),
      ipAddress: s.ipAddress,
      location: 'Unknown',
      device: s.deviceName,
      status: 'Success' as const,
    }));

    return NextResponse.json(successResponse(history, 'Sessions retrieved successfully'));
  } catch (error) {
    return handleError(error);
  }
}
