import { NextResponse } from 'next/server';
import prisma from '@/server/shared/database/Prisma';

export async function GET() {
  const start = Date.now();
  const memory = process.memoryUsage();
  const uptime = process.uptime();

  let dbStatus = 'healthy';
  let dbError: string | null = null;
  try {
    await prisma.$queryRaw`SELECT 1`;
  } catch (e: any) {
    dbStatus = 'unhealthy';
    dbError = e.message;
  }

  const responseTime = Date.now() - start;

  return NextResponse.json({
    status: dbStatus === 'healthy' ? 'healthy' : 'degraded',
    version: process.env.APP_VERSION || '1.0.0',
    environment: process.env.APP_ENV || 'local',
    uptime: Math.floor(uptime),
    responseTimeMs: responseTime,
    database: {
      status: dbStatus,
      error: dbError,
      provider: 'postgresql',
    },
    memory: {
      heapUsed: Math.round(memory.heapUsed / 1024 / 1024),
      heapTotal: Math.round(memory.heapTotal / 1024 / 1024),
      rss: Math.round(memory.rss / 1024 / 1024),
    },
    timestamp: new Date().toISOString(),
  });
}
