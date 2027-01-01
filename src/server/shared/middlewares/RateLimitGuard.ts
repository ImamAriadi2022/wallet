import { rateLimitService } from "@/server/shared/lib/RateLimitService";

const RATE_LIMITS: Record<string, { max: number; window: number }> = {
  // LOGIN: { max: 5, window: 900000 },
  REGISTER: { max: 3, window: 60000 },
  FORGOT_PASSWORD: { max: 3, window: 60000 },
  AI_EXECUTE: { max: 30, window: 60000 },
  FEEDBACK: { max: 10, window: 60000 },
  TESTIMONIAL: { max: 5, window: 60000 },
  SURVEY_RESPOND: { max: 10, window: 60000 },
  SUBSCRIPTION_CHECKOUT: { max: 5, window: 60000 },
  ADMIN_API: { max: 60, window: 60000 },
};

export async function rateLimitGuard(key: string, identifier: string) {
  const limit = RATE_LIMITS[key];
  if (!limit) return;
  return rateLimitService.check(`${key}:${identifier}`, limit.max, limit.window);
}
