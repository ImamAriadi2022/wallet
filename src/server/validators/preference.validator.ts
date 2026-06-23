import { z } from 'zod';

export const PreferenceSchema = z.object({
  enableSystem: z.boolean().optional(),
  enableFinance: z.boolean().optional(),
  enableTravel: z.boolean().optional(),
  enableWishlist: z.boolean().optional(),
  enableGoals: z.boolean().optional(),
  enableProjects: z.boolean().optional(),
  enableTasks: z.boolean().optional(),
  enableAI: z.boolean().optional(),
  enableSubscription: z.boolean().optional(),
  enableAnnouncements: z.boolean().optional(),
  taskReminder: z.boolean().optional(),
  goalReminder: z.boolean().optional(),
  travelReminder: z.boolean().optional(),
  wishlistReminder: z.boolean().optional(),
});

export type PreferenceInput = z.infer<typeof PreferenceSchema>;
