import { z } from 'zod';

const AIConsentSchema = z.object({
  allowAI: z.boolean().optional(),
  allowFinanceAnalysis: z.boolean().optional(),
  allowTaskAnalysis: z.boolean().optional(),
  allowGoalAnalysis: z.boolean().optional(),
  allowTravelAnalysis: z.boolean().optional(),
  allowWishlistAnalysis: z.boolean().optional(),
});

const NotificationPreferenceSchema = z.object({
  emailNotification: z.boolean().optional(),
  pushNotification: z.boolean().optional(),
  taskReminder: z.boolean().optional(),
  goalReminder: z.boolean().optional(),
  travelReminder: z.boolean().optional(),
  wishlistReminder: z.boolean().optional(),
  marketingNotification: z.boolean().optional(),
});

const PrivacyPreferenceSchema = z.object({
  hideProfile: z.boolean().optional(),
  allowPublicTestimonial: z.boolean().optional(),
  allowTeamInvitations: z.boolean().optional(),
  allowActivityTracking: z.boolean().optional(),
  allowAnalytics: z.boolean().optional(),
  localDataEncryption: z.boolean().optional(),
});

export const PrivacyUpdateSchema = z.object({
  aiConsent: AIConsentSchema.optional(),
  notificationPreference: NotificationPreferenceSchema.optional(),
  privacyPreference: PrivacyPreferenceSchema.optional(),
});

export type PrivacyUpdateInput = z.infer<typeof PrivacyUpdateSchema>;
