import { z } from 'zod';

export const AnnouncementSchema = z.object({
  title: z.string(),
  content: z.string(),
  priority: z.enum(['NORMAL', 'IMPORTANT', 'CRITICAL']).optional(),
  isActive: z.boolean().optional(),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
});

export type AnnouncementInput = z.infer<typeof AnnouncementSchema>;
