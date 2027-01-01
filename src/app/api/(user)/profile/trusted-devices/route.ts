import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import prisma from '@/server/shared/database/Prisma';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';

function formatRelativeTime(date: Date) {
  const diffMs = Date.now() - date.getTime();
  const diffHours = Math.max(0, Math.floor(diffMs / (1000 * 60 * 60)));
  if (diffHours < 1) return 'Baru saja';
  if (diffHours < 24) return `${diffHours} jam yang lalu`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays} hari yang lalu`;
}

export async function GET(req: NextRequest) {
  try {
    const authenticatedUser = await authGuard(req);
    const devices = await prisma.trustedDevice.findMany({
      where: { userId: authenticatedUser.id, isTrusted: true },
      orderBy: { lastUsedAt: 'desc' },
    });

    const payload = devices.map((device, index) => ({
      id: device.id,
      deviceName: device.deviceName,
      location: 'Unknown',
      lastActive: formatRelativeTime(device.lastUsedAt),
      isCurrent: index === 0,
      trustedAt: device.trustedAt.toISOString(),
      lastUsedAt: device.lastUsedAt.toISOString(),
    }));

    return NextResponse.json(successResponse(payload, 'Trusted devices retrieved successfully'));
  } catch (error) {
    return handleError(error);
  }
}
