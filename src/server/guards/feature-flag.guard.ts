import { FeatureFlagService } from '../services/feature-flag.service';
import { ForbiddenError } from '../errors/app-error';

const flagService = new FeatureFlagService();

export async function featureFlagGuard(key: string) {
  const enabled = await flagService.isEnabled(key);
  if (!enabled) {
    throw new ForbiddenError(`Feature '${key}' is currently disabled`);
  }
}
