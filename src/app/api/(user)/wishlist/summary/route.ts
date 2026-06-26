import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import prisma from '@/server/shared/database/Prisma';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';

export async function GET(req: NextRequest) {
  try {
    const user = await authGuard(req);
    const items = await prisma.wishlist.findMany({ where: { userId: user.id } });

    const totalWishlist = items.length;
    const readyToBuy = items.filter(i => i.status === 'READY_TO_BUY').length;
    const purchased = items.filter(i => i.status === 'PURCHASED').length;
    const totalTargetValue = items.reduce((sum, i) => sum + i.targetPrice, 0);
    const totalSaved = items.reduce((sum, i) => sum + i.savedAmount, 0);

    const priorityOrder: Record<string, number> = { URGENT: 4, HIGH: 3, MEDIUM: 2, LOW: 1 };
    const highestPriority = items.reduce<{ priority: string; count: number }>((best, item) => {
      const score = priorityOrder[item.priority] || 0;
      if (score > (priorityOrder[best.priority] || 0)) {
        return { priority: item.priority, count: 1 };
      }
      if (score === (priorityOrder[best.priority] || 0) && score > 0) {
        return { ...best, count: best.count + 1 };
      }
      return best;
    }, { priority: 'NONE', count: 0 });

    return NextResponse.json(successResponse({
      totalWishlist,
      readyToBuy,
      purchased,
      totalTargetValue,
      totalSaved,
      highestPriority: highestPriority.priority,
      highestPriorityCount: highestPriority.count,
    }, 'Wishlist summary retrieved successfully'));
  } catch (error) {
    return handleError(error);
  }
}
