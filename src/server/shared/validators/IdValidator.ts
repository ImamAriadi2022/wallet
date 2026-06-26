import { z } from 'zod';

export const BaseIdSchema = z.object({
  id: z.string().uuid('Invalid ID format. Must be a UUID.'),
});

export type BaseIdInput = z.infer<typeof BaseIdSchema>;
