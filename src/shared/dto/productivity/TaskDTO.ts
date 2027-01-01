import { z } from 'zod'

const DateTransform = z.string().optional().nullable().transform(val => {
  if (!val) return null;
  const trimmed = val.trim();
  if (!trimmed) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    return `${trimmed}T00:00:00.000Z`;
  }
  return trimmed;
});

export const CreateTaskDTOSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200),
  description: z.string().max(1000).optional().nullable(),
  status: z.enum(['TODO', 'IN_PROGRESS', 'REVIEW', 'DONE', 'CANCELLED']).default('TODO'),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']).default('MEDIUM'),
  dueDate: DateTransform,
  projectId: z.string().uuid().optional().nullable(),
  teamId: z.string().optional().nullable(),
  assigneeId: z.string().optional().nullable(),
  labelIds: z.array(z.string().uuid()).optional(),
  checklist: z.array(z.object({
    id: z.string().optional(),
    title: z.string(),
    isDone: z.boolean().optional(),
  })).optional(),
})

export const UpdateTaskDTOSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().max(1000).optional().nullable(),
  status: z.enum(['TODO', 'IN_PROGRESS', 'REVIEW', 'DONE', 'CANCELLED']).optional(),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']).optional(),
  dueDate: DateTransform,
  projectId: z.string().uuid().optional().nullable(),
  teamId: z.string().optional().nullable(),
  assigneeId: z.string().optional().nullable(),
  labelIds: z.array(z.string().uuid()).optional(),
  checklist: z.array(z.object({
    id: z.string().optional(),
    title: z.string().min(1),
    isDone: z.boolean().optional().default(false),
  })).optional(),
})

export type CreateTaskDTO = z.infer<typeof CreateTaskDTOSchema>
export type UpdateTaskDTO = z.infer<typeof UpdateTaskDTOSchema>

export interface TaskResponseDTO {
  id: string
  userId: string
  projectId: string | null
  title: string
  description: string | null
  status: string
  priority: string
  dueDate: string | null
  completedAt: string | null
  createdAt: string
  updatedAt: string
  project: { id: string; name: string } | null
  labels: { id: string; name: string; color: string }[]
}

export interface TaskFilterDTO {
  userId: string
  status?: string
  priority?: string
  projectId?: string
  labelId?: string
  startDate?: string
  endDate?: string
  q?: string
  page?: number
  limit?: number
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
}
