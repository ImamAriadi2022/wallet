import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import prisma from '@/server/shared/database/Prisma';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';

const ALLOWED_FIELDS = [
  'enableSystem', 'enableFinance', 'enableGoals', 'enableProjects',
  'enableTasks', 'enableTravel', 'enableWishlist', 'enableAI',
  'enableSubscription', 'enableAnnouncements',
  'taskReminder', 'goalReminder', 'travelReminder', 'wishlistReminder',
] as const;

export async function GET(req: NextRequest) {
  try {
    const user = await authGuard(req);
    const preference = await prisma.notificationPreference.findUnique({
      where: { userId: user.id },
    });
    return NextResponse.json(successResponse(preference));
  } catch (error) {
    return handleError(error);
  }
}

export async function PUT(req: NextRequest) {
  try {
    const user = await authGuard(req);
    const body = await req.json();
    const data: Record<string, boolean> = {};
    for (const field of ALLOWED_FIELDS) {
      if (typeof body[field] === 'boolean') {
        data[field] = body[field];
      }
    }
    const preference = await prisma.notificationPreference.upsert({
      where: { userId: user.id },
      update: data,
      create: { userId: user.id, ...data },
    });
    return NextResponse.json(successResponse(preference));
  } catch (error) {
    return handleError(error);
  }
}
