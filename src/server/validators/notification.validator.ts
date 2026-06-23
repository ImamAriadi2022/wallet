import { z } from 'zod';

export const NotificationSchema = z.object({
  title: z.string().min(1).max(255),
  message: z.string(),
  type: z.enum(['INFO', 'SUCCESS', 'WARNING', 'ERROR', 'SYSTEM', 'AI']),
  category: z.enum(['TASK', 'GOAL', 'PROJECT', 'TRAVEL', 'WISHLIST', 'FINANCE', 'TEAM', 'AI', 'SUBSCRIPTION', 'SYSTEM', 'ANNOUNCEMENT']),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']).optional().default('MEDIUM'),
  metadata: z.any().optional(),
});

export type NotificationInput = z.infer<typeof NotificationSchema>;
