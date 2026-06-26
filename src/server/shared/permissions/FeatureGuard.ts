import { ForbiddenError } from "@/server/shared/errors/AppError";

/**
 * Placeholder guard to assert that a system module/feature is enabled.
 */
export function featureGuard(featureName: string, isEnabled: boolean) {
  if (!isEnabled) {
    throw new ForbiddenError(`Feature ${featureName} is currently disabled`);
  }
}
