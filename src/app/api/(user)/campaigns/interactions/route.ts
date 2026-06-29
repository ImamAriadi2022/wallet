import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { UserCampaignInteractionRepository } from '@/server/admin/campaigns/UserCampaignInteractionRepository';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';
import prisma from '@/server/shared/database/Prisma';
import { z } from 'zod';

const InteractionSchema = z.object({
  campaignId: z.string().min(1),
  status: z.enum(['DISMISSED', 'REMIND_LATER', 'COMPLETED']),
});

export async function GET(req: NextRequest) {
  try {
    const user = await authGuard(req);
    
    // Fetch user username
    const dbUser = await prisma.user.findUnique({ where: { id: user.id } });
    const username = dbUser?.username || 'user';

    const repo = new UserCampaignInteractionRepository();
    const interactions = await repo.findByUserId(user.id);

    // Map output to match frontend structure (e.g. userId as username)
    const mapped = interactions.map(i => ({
      id: i.id,
      campaignId: i.campaignId,
      userId: username, // map userId to username to align with frontend
      status: i.status,
      remindedAt: i.remindedAt?.toISOString() || null,
      dismissedAt: i.dismissedAt?.toISOString() || null,
      completedAt: i.completedAt?.toISOString() || null,
      timestamp: i.updatedAt.toISOString(),
    }));

    return NextResponse.json(successResponse(mapped, 'User campaign interactions retrieved'));
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await authGuard(req);
    
    // Fetch user username
    const dbUser = await prisma.user.findUnique({ where: { id: user.id } });
    const username = dbUser?.username || 'user';

    const body = await req.json();
    const { campaignId, status } = InteractionSchema.parse(body);

    const repo = new UserCampaignInteractionRepository();
    const interaction = await repo.upsertInteraction(user.id, campaignId, status);

    const mapped = {
      id: interaction.id,
      campaignId: interaction.campaignId,
      userId: username,
      status: interaction.status,
      remindedAt: interaction.remindedAt?.toISOString() || null,
      dismissedAt: interaction.dismissedAt?.toISOString() || null,
      completedAt: interaction.completedAt?.toISOString() || null,
      timestamp: interaction.updatedAt.toISOString(),
    };

    return NextResponse.json(successResponse(mapped, 'Interaction logged successfully'));
  } catch (error) {
    return handleError(error);
  }
}
