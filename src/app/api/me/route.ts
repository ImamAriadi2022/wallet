import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { UserRepository } from '@/server/repositories/user.repository';
import { ProfileService } from '@/server/services/profile.service';
import { SettingsService } from '@/server/services/settings.service';
import { PrivacyService } from '@/server/services/privacy.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';
import { NotFoundError } from '@/server/errors/app-error';
import { ProfileUpdateSchema } from '@/server/validators/profile.validator';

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

    const { passwordHash, pinHash, webauthnCredentialId, webauthnPublicKey, ...safeUser } = user as any;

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
