import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import prisma from '@/server/lib/prisma';
import { ForbiddenError, NotFoundError } from '@/server/errors/app-error';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';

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
