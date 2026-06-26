import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { adminGuard } from '@/server/shared/permissions/AdminGuard';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';
import prisma from '@/server/shared/database/Prisma';

export async function GET(req: NextRequest, { params }: any) {
  try {
    const user = await authGuard(req);
    adminGuard(user);
    const log = await prisma.auditLog.findUnique({ where: { id: params.id } });
    if (!log) {
      return NextResponse.json(successResponse(null, 'Audit log not found'), { status: 404 });
    }
    return NextResponse.json(successResponse(log));
  } catch (error) {
    return handleError(error);
  }
}
