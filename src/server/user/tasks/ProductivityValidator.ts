import { z } from 'zod';

export const TaskLabelSchema = z.object({
  name: z.string().min(1, 'Name is required').max(50),
  color: z.string().default('#6366f1'),
});

export const TaskLabelUpdateSchema = z.object({
  name: z.string().min(1).max(50).optional(),
  color: z.string().optional(),
});

export type TaskLabelInput = z.infer<typeof TaskLabelSchema>;
export type TaskLabelUpdateInput = z.infer<typeof TaskLabelUpdateSchema>;
