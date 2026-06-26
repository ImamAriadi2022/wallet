import { z } from 'zod';

const DateTransformSchema = z.string().optional().nullable().transform(val => {
  if (!val) return val;
  if (/^\d{4}-\d{2}-\d{2}$/.test(val)) {
    return `${val}T00:00:00.000Z`;
  }
  return val;
});

export const TaskSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200),
  description: z.string().max(1000).optional().nullable(),
  status: z.enum(['TODO', 'IN_PROGRESS', 'REVIEW', 'DONE', 'CANCELLED', 'Backlog', 'Todo', 'In Progress', 'Review', 'Done']).default('TODO'),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']).default('MEDIUM'),
  dueDate: DateTransformSchema,
  projectId: z.string().uuid().optional().nullable(),
  labelIds: z.array(z.string().uuid()).optional(),
  labels: z.array(z.string()).optional(),
});

export const TaskUpdateSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().max(1000).optional().nullable(),
  status: z.enum(['TODO', 'IN_PROGRESS', 'REVIEW', 'DONE', 'CANCELLED', 'Backlog', 'Todo', 'In Progress', 'Review', 'Done']).optional(),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']).optional(),
  dueDate: DateTransformSchema,
  projectId: z.string().uuid().optional().nullable(),
  labelIds: z.array(z.string().uuid()).optional(),
  labels: z.array(z.string()).optional(),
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
  name: z.string().min(1, 'Name is required').max(200).optional(),
  title: z.string().min(1).max(200).optional(),
  description: z.string().max(1000).optional().nullable(),
  status: z.enum(['PLANNING', 'ACTIVE', 'ON_HOLD', 'COMPLETED', 'CANCELLED']).default('PLANNING'),
  startDate: DateTransformSchema,
  endDate: DateTransformSchema,
  color: z.string().optional(),
  progress: z.number().optional(),
});

export const ProjectUpdateSchema = z.object({
  name: z.string().min(1).max(200).optional(),
  title: z.string().min(1).max(200).optional(),
  description: z.string().max(1000).optional().nullable(),
  status: z.enum(['PLANNING', 'ACTIVE', 'ON_HOLD', 'COMPLETED', 'CANCELLED']).optional(),
  startDate: DateTransformSchema,
  endDate: DateTransformSchema,
  color: z.string().optional(),
  progress: z.number().optional(),
});

export const GoalSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200).optional(),
  name: z.string().min(1).max(200).optional(),
  description: z.string().max(1000).optional().nullable(),
  category: z.enum(['FINANCE', 'CAREER', 'EDUCATION', 'TRAVEL', 'HEALTH', 'PROJECT', 'PERSONAL', 'OTHER', 'FINANCIAL', 'LIFE']).default('OTHER'),
  targetValue: z.number().min(0).optional(),
  targetAmount: z.number().min(0).optional(),
  currentValue: z.number().min(0).optional(),
  currentAmount: z.number().min(0).optional(),
  targetDate: DateTransformSchema,
  deadline: DateTransformSchema,
  status: z.enum(['ACTIVE', 'COMPLETED', 'CANCELLED', 'PAUSED']).default('ACTIVE'),
  notes: z.string().optional().nullable(),
  icon: z.string().optional(),
  color: z.string().optional(),
});

export const GoalUpdateSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  name: z.string().min(1).max(200).optional(),
  description: z.string().max(1000).optional().nullable(),
  category: z.enum(['FINANCE', 'CAREER', 'EDUCATION', 'TRAVEL', 'HEALTH', 'PROJECT', 'PERSONAL', 'OTHER', 'FINANCIAL', 'LIFE']).optional(),
  targetValue: z.number().min(0).optional(),
  targetAmount: z.number().min(0).optional(),
  currentValue: z.number().min(0).optional(),
  currentAmount: z.number().min(0).optional(),
  targetDate: DateTransformSchema,
  deadline: DateTransformSchema,
  status: z.enum(['ACTIVE', 'COMPLETED', 'CANCELLED', 'PAUSED']).optional(),
  notes: z.string().optional().nullable(),
  icon: z.string().optional(),
  color: z.string().optional(),
});

export const GoalMilestoneSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200),
  description: z.string().max(500).optional().nullable(),
  isCompleted: z.boolean().default(false),
  completed: z.boolean().optional(),
  order: z.number().int().min(0).default(0),
});

export const GoalMilestoneUpdateSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().max(500).optional().nullable(),
  isCompleted: z.boolean().optional(),
  completed: z.boolean().optional(),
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
