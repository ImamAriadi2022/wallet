import { z } from 'zod';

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
  notificationPreference: NotificationPreferenceSchema.optional(),
  privacyPreference: PrivacyPreferenceSchema.optional(),
});

export type PrivacyUpdateInput = z.infer<typeof PrivacyUpdateSchema>;
