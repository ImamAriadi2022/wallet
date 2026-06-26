import { z } from 'zod';

export const ReminderSchema = z.object({
  type: z.enum(['FEEDBACK', 'TESTIMONIAL', 'SURVEY', 'GOAL', 'TASK', 'TRIP', 'WISHLIST']),
  targetId: z.string().optional(),
  remindAt: z.string().datetime().optional(),
});

export type ReminderInput = z.infer<typeof ReminderSchema>;
