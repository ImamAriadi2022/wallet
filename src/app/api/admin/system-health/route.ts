import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { adminGuard } from '@/server/shared/permissions/AdminGuard';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';
import prisma from '@/server/shared/database/Prisma';

export async function GET(req: NextRequest) {
  try {
    const user = await authGuard(req);
    adminGuard(user);
    const [dbResult, plans] = await Promise.all([
      prisma.$queryRaw`SELECT 1 as ok`.catch(() => null),
      prisma.plan.count(),
    ]);
    return NextResponse.json(successResponse({
      databaseStatus: dbResult ? 'connected' : 'disconnected',
      totalPlans: plans,
      nodeVersion: process.version,
      environment: process.env.NODE_ENV || 'development',
      platform: process.platform,
      memoryUsage: process.memoryUsage(),
    }));
  } catch (error) {
    return handleError(error);
  }
}
