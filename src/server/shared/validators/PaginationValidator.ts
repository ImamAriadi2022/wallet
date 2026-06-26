import { z } from 'zod';

export const BasePaginationSchema = z.object({
  page: z.preprocess((val: unknown) => Number(val ?? 1), z.number().min(1).default(1)),
  limit: z.preprocess((val: unknown) => Number(val ?? 10), z.number().min(1).max(100).default(10)),
});

export type BasePaginationInput = z.infer<typeof BasePaginationSchema>;
