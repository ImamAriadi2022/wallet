import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { adminGuard } from '@/server/guards/admin.guard';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';
import prisma from '@/server/lib/prisma';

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
