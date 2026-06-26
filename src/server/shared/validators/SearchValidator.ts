import { z } from 'zod';

export const BaseSearchSchema = z.object({
  q: z.string().optional(),
  sortBy: z.string().optional(),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

export type BaseSearchInput = z.infer<typeof BaseSearchSchema>;
