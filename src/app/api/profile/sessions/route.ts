import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { SessionRepository } from '@/server/repositories/session.repository';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';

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
