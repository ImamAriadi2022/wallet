import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { UserRepository } from '@/server/shared/auth/UserRepository';
import { ProfileService } from '@/server/user/profile/ProfileService';
import { SettingsService } from '@/server/user/settings/SettingsService';
import { PrivacyService } from '@/server/user/settings/PrivacyService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';
import { NotFoundError } from '@/server/shared/errors/AppError';
import { ProfileUpdateSchema } from '@/server/user/profile/ProfileValidator';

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

    const { ...safeUser } = user as any;

    return NextResponse.json(
      successResponse({
        user: safeUser,
        profile,
        settings,
        aiConsent,
        notificationPreference,
        privacyPreference,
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
    const validatedData = ProfileUpdateSchema.parse(body);

    const profileService = new ProfileService();
    const profile = await profileService.updateProfile(authenticatedUser.id, validatedData);

    return NextResponse.json(successResponse(profile, 'Profile updated successfully'));
  } catch (error) {
    return handleError(error);
  }
}
