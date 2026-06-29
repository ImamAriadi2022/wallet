import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { UserRepository } from '@/server/shared/auth/UserRepository';
import { ProfileService } from '@/server/user/profile/ProfileService';
import { SettingsService } from '@/server/user/settings/SettingsService';
import { PrivacyService } from '@/server/user/settings/PrivacyService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';
import { NotFoundError, ConflictError } from '@/server/shared/errors/AppError';
import { ProfileUpdateSchema } from '@/server/user/profile/ProfileValidator';
import prisma from '@/server/shared/database/Prisma';

const UserUpdateSchema = z.object({
  username: z.string().min(3, 'Username must be at least 3 characters').optional(),
  email: z.string().email('Invalid email address').optional(),
});

export async function GET(req: NextRequest) {
  try {
    const authenticatedUser = await authGuard(req);

    const userRepo = new UserRepository();
    const user = await userRepo.findById(authenticatedUser.id);
    if (!user) {
      throw new NotFoundError('User not found');
    }

    const profileService = new ProfileService();
    const settingsService = new SettingsService();
    const privacyService = new PrivacyService();

    const [profile, settings, aiConsent, notificationPreference, privacyPreference] = await Promise.all([
      profileService.getProfile(authenticatedUser.id),
      settingsService.getSettings(authenticatedUser.id),
      privacyService.getAIConsent(authenticatedUser.id),
      privacyService.getNotificationPreference(authenticatedUser.id),
      privacyService.getPrivacyPreference(authenticatedUser.id),
    ]);
    const [subscription, aiQuota] = await Promise.all([
      prisma.subscription.findUnique({
        where: { userId: authenticatedUser.id },
        select: {
          startedAt: true,
          expiresAt: true,
          isLifetime: true,
          status: true,
          plan: {
            select: {
              name: true,
              slug: true,
              dailyAIQuota: true,
              maxTeams: true,
              maxProjects: true,
              maxGoals: true,
              maxTrips: true,
              maxWishlist: true,
            },
          },
        },
      }),
      prisma.aIQuota.findUnique({
        where: { userId: authenticatedUser.id },
        select: {
          dailyLimit: true,
          usedToday: true,
          lastResetDate: true,
        },
      }),
    ]);

    const { ...safeUser } = user as any;

    return NextResponse.json(
      successResponse({
        user: safeUser,
        profile,
        settings,
        aiConsent,
        notificationPreference,
        privacyPreference,
        subscription,
        aiQuota,
      }, 'User core data retrieved successfully')
    );
  } catch (error) {
    return handleError(error);
  }
}

export async function PUT(req: NextRequest) {
  try {
    const authenticatedUser = await authGuard(req);

    const body = await req.json();

    const result: Record<string, unknown> = {};
    const userRepo = new UserRepository();

    if (body.username || body.email) {
      const userData = UserUpdateSchema.parse(body);

      if (userData.username) {
        const existing = await userRepo.findByUsername(userData.username);
        if (existing && existing.id !== authenticatedUser.id) {
          throw new ConflictError('Username already taken');
        }
      }

      if (userData.email) {
        const existing = await userRepo.findByEmail(userData.email);
        if (existing && existing.id !== authenticatedUser.id) {
          throw new ConflictError('Email already registered');
        }
      }

      const updatedUser = await prisma.user.update({
        where: { id: authenticatedUser.id },
        data: {
          ...(userData.username ? { username: userData.username } : {}),
          ...(userData.email ? { email: userData.email } : {}),
        },
      });

      if (userData.username) result.username = updatedUser.username;
      if (userData.email) result.email = updatedUser.email;
    }

    const profileFields = ['fullName', 'bio', 'avatar', 'phone', 'dateOfBirth', 'timezone', 'language', 'country'];
    const hasProfileFields = profileFields.some((f) => body[f] !== undefined);

    if (hasProfileFields) {
      const profileData = ProfileUpdateSchema.parse(body);
      const profileService = new ProfileService();
      const profile = await profileService.updateProfile(authenticatedUser.id, profileData);
      Object.assign(result, profile);
    }

    return NextResponse.json(successResponse(Object.keys(result).length > 0 ? result : body, 'Updated successfully'));
  } catch (error) {
    return handleError(error);
  }
}
