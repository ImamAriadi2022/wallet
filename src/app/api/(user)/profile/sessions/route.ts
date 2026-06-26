import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { SessionRepository } from '@/server/shared/auth/SessionRepository';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';

export async function GET(req: NextRequest) {
  try {
    const authenticatedUser = await authGuard(req);

    const sessionRepo = new SessionRepository();
    const activeSessions = await sessionRepo.findActiveByUserId(authenticatedUser.id);

    return NextResponse.json(successResponse(activeSessions, 'Active sessions retrieved successfully'));
  } catch (error) {
    return handleError(error);
  }
}
