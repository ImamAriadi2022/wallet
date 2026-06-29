import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { adminGuard } from '@/server/shared/permissions/AdminGuard';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';
import prisma from '@/server/shared/database/Prisma';

export async function GET() {
  try {
    const record = await prisma.landingContent.findFirst({ orderBy: { createdAt: 'desc' } });
    return NextResponse.json(successResponse(record?.content || null, 'Landing content retrieved'));
  } catch (error) {
    return handleError(error);
  }
}

export async function PUT(req: NextRequest) {
  try {
    const user = await authGuard(req);
    adminGuard(user);

    const body = await req.json();

    const existing = await prisma.landingContent.findFirst({ orderBy: { createdAt: 'desc' } });
    if (existing) {
      await prisma.landingContent.update({ where: { id: existing.id }, data: { content: body } });
    } else {
      await prisma.landingContent.create({ data: { content: body } });
    }

    return NextResponse.json(successResponse(body, 'Landing content saved successfully'));
  } catch (error) {
    return handleError(error);
  }
}
