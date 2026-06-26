import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import prisma from '@/server/shared/database/Prisma';
import { ForbiddenError, NotFoundError } from '@/server/shared/errors/AppError';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';

export async function DELETE(
  req: NextRequest,
  props: { params: Promise<{ id: string }> }
) {
  try {
    const authenticatedUser = await authGuard(req);
    const { id: sessionId } = await props.params;

    // Find session
    const session = await prisma.session.findUnique({
      where: { id: sessionId },
    });

    if (!session) {
      throw new NotFoundError('Session not found');
    }

    // Assert ownership
    if (session.userId !== authenticatedUser.id) {
      throw new ForbiddenError('You can only logout your own sessions');
    }

    // Invalidate session
    const updatedSession = await prisma.session.update({
      where: { id: sessionId },
      data: { isActive: false },
    });

    return NextResponse.json(successResponse(updatedSession, 'Session terminated successfully'));
  } catch (error) {
    return handleError(error);
  }
}
