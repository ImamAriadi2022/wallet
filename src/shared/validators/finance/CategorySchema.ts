import { z } from 'zod';

export const CategorySchema = z.object({
  name: z.string().min(1, 'Name is required').max(50),
  color: z.string().default('#6366f1'),
  type: z.enum(['EXPENSE', 'INCOME']).default('EXPENSE'),
});

export type CategoryInput = z.infer<typeof CategorySchema>;
