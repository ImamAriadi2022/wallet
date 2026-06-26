import { FeatureFlagService } from "@/server/admin/system/FeatureFlagService";
import { ForbiddenError } from "@/server/shared/errors/AppError";

const flagService = new FeatureFlagService();

export async function featureFlagGuard(key: string) {
  const enabled = await flagService.isEnabled(key);
  if (!enabled) {
    throw new ForbiddenError(`Feature '${key}' is currently disabled`);
  }
}
