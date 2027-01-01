import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';
import prisma from '@/server/shared/database/Prisma';

export async function GET(req: NextRequest) {
  try {
    const user = await authGuard(req);
    const sp = req.nextUrl.searchParams;
    const q = sp.get('q') || '';

    if (q.length < 2) {
      return NextResponse.json(successResponse([]));
    }

    const users = await prisma.user.findMany({
      where: {
        OR: [
          { username: { contains: q } },
          { name: { contains: q } },
          { email: { contains: q } }
        ],
        NOT: { id: user.id }
      },
      select: {
        id: true,
        username: true,
        name: true,
        avatar: true
      },
      take: 5
    });

    return NextResponse.json(successResponse(users));
  } catch (error) {
    return handleError(error);
  }
}
