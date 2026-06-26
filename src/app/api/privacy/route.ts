import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { PrivacyService } from '@/server/user/settings/PrivacyService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';
import { PrivacyUpdateSchema } from '@/server/user/settings/PrivacyValidator';

export async function PUT(req: NextRequest) {
  try {
    const authenticatedUser = await authGuard(req);

    const body = await req.json();
    const validatedData = PrivacyUpdateSchema.parse(body);

    const privacyService = new PrivacyService();
    const results: Record<string, any> = {};

    if (validatedData.aiConsent) {
      results.aiConsent = await privacyService.updateAIConsent(authenticatedUser.id, validatedData.aiConsent);
    }

    if (validatedData.notificationPreference) {
      results.notificationPreference = await privacyService.updateNotificationPreference(authenticatedUser.id, validatedData.notificationPreference);
    }

    if (validatedData.privacyPreference) {
      results.privacyPreference = await privacyService.updatePrivacyPreference(authenticatedUser.id, validatedData.privacyPreference);
    }

    return NextResponse.json(successResponse(results, 'Privacy preferences updated successfully'));
  } catch (error) {
    return handleError(error);
  }
}
