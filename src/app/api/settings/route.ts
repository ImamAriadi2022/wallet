import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { SettingsService } from '@/server/services/settings.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';
import { SettingsUpdateSchema } from '@/server/validators/settings.validator';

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
