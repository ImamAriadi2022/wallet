import { z } from 'zod';

export const TaskSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200),
  description: z.string().max(1000).optional().nullable(),
  status: z.enum(['TODO', 'IN_PROGRESS', 'REVIEW', 'DONE', 'CANCELLED']).default('TODO'),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']).default('MEDIUM'),
  dueDate: z.string().datetime().optional().nullable(),
  projectId: z.string().uuid().optional().nullable(),
  labelIds: z.array(z.string().uuid()).optional(),
});

export const TaskUpdateSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().max(1000).optional().nullable(),
  status: z.enum(['TODO', 'IN_PROGRESS', 'REVIEW', 'DONE', 'CANCELLED']).optional(),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']).optional(),
  dueDate: z.string().datetime().optional().nullable(),
  projectId: z.string().uuid().optional().nullable(),
  labelIds: z.array(z.string().uuid()).optional(),
});

export const TaskLabelSchema = z.object({
  name: z.string().min(1, 'Name is required').max(50),
  color: z.string().default('#6366f1'),
});

export const TaskLabelUpdateSchema = z.object({
  name: z.string().min(1).max(50).optional(),
  color: z.string().optional(),
});

export const ProjectSchema = z.object({
  name: z.string().min(1, 'Name is required').max(200),
  description: z.string().max(1000).optional().nullable(),
  status: z.enum(['PLANNING', 'ACTIVE', 'ON_HOLD', 'COMPLETED', 'CANCELLED']).default('PLANNING'),
  startDate: z.string().datetime().optional().nullable(),
  endDate: z.string().datetime().optional().nullable(),
});

export const ProjectUpdateSchema = z.object({
  name: z.string().min(1).max(200).optional(),
  description: z.string().max(1000).optional().nullable(),
  status: z.enum(['PLANNING', 'ACTIVE', 'ON_HOLD', 'COMPLETED', 'CANCELLED']).optional(),
  startDate: z.string().datetime().optional().nullable(),
  endDate: z.string().datetime().optional().nullable(),
});

export const GoalSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200),
  description: z.string().max(1000).optional().nullable(),
  category: z.enum(['FINANCE', 'CAREER', 'EDUCATION', 'TRAVEL', 'HEALTH', 'PROJECT', 'PERSONAL', 'OTHER']).default('OTHER'),
  targetValue: z.number().min(0).default(0),
  currentValue: z.number().min(0).default(0),
  targetDate: z.string().datetime().optional().nullable(),
  status: z.enum(['ACTIVE', 'COMPLETED', 'CANCELLED', 'PAUSED']).default('ACTIVE'),
});

export const GoalUpdateSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().max(1000).optional().nullable(),
  category: z.enum(['FINANCE', 'CAREER', 'EDUCATION', 'TRAVEL', 'HEALTH', 'PROJECT', 'PERSONAL', 'OTHER']).optional(),
  targetValue: z.number().min(0).optional(),
  currentValue: z.number().min(0).optional(),
  targetDate: z.string().datetime().optional().nullable(),
  status: z.enum(['ACTIVE', 'COMPLETED', 'CANCELLED', 'PAUSED']).optional(),
});

export const GoalMilestoneSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200),
  description: z.string().max(500).optional().nullable(),
  isCompleted: z.boolean().default(false),
  order: z.number().int().min(0).default(0),
});

export const GoalMilestoneUpdateSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().max(500).optional().nullable(),
  isCompleted: z.boolean().optional(),
  order: z.number().int().min(0).optional(),
});

export type TaskInput = z.infer<typeof TaskSchema>;
export type TaskUpdateInput = z.infer<typeof TaskUpdateSchema>;
export type TaskLabelInput = z.infer<typeof TaskLabelSchema>;
export type TaskLabelUpdateInput = z.infer<typeof TaskLabelUpdateSchema>;
export type ProjectInput = z.infer<typeof ProjectSchema>;
export type ProjectUpdateInput = z.infer<typeof ProjectUpdateSchema>;
export type GoalInput = z.infer<typeof GoalSchema>;
export type GoalUpdateInput = z.infer<typeof GoalUpdateSchema>;
export type GoalMilestoneInput = z.infer<typeof GoalMilestoneSchema>;
export type GoalMilestoneUpdateInput = z.infer<typeof GoalMilestoneUpdateSchema>;
