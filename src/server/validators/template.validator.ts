import { z } from 'zod';

export const NotificationTemplateSchema = z.object({
  key: z.string(),
  titleTemplate: z.string(),
  messageTemplate: z.string(),
  category: z.string().optional(),
  isActive: z.boolean().optional(),
});

export type NotificationTemplateInput = z.infer<typeof NotificationTemplateSchema>;
