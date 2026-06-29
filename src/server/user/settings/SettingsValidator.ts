import { z } from 'zod';

export const SettingsUpdateSchema = z.object({
  theme: z.enum(['LIGHT', 'DARK', 'SYSTEM']).optional(),
  language: z.string().min(2).max(10).optional(),
  currency: z.string().min(1).max(10).optional(),
  timezone: z.string().min(1).optional(),
  dateFormat: z.string().min(1).optional(),
  firstDayOfWeek: z.enum(['MONDAY', 'SUNDAY', 'SATURDAY']).optional(),
  featureBilling: z.boolean().optional(),
  featurePaymentGateway: z.boolean().optional(),
  featureAiPremium: z.boolean().optional(),
  featureTeams: z.boolean().optional(),
});

export type SettingsUpdateInput = z.infer<typeof SettingsUpdateSchema>;
