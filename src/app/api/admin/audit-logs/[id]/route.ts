import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { adminGuard } from '@/server/guards/admin.guard';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';
import prisma from '@/server/lib/prisma';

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
