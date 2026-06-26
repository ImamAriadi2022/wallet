import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { SettingsService } from '@/server/user/settings/SettingsService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';
import { SettingsUpdateSchema } from '@/server/user/settings/SettingsValidator';

export async function PUT(req: NextRequest) {
  try {
    const authenticatedUser = await authGuard(req);

    const body = await req.json();
    const validatedData = SettingsUpdateSchema.parse(body);

    const settingsService = new SettingsService();
    const settings = await settingsService.updateSettings(authenticatedUser.id, validatedData);

    return NextResponse.json(successResponse(settings, 'Settings updated successfully'));
  } catch (error) {
    return handleError(error);
  }
}
