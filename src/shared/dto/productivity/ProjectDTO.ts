import { z } from 'zod'

const DateTransform = z.string().optional().nullable().transform(val => {
  if (!val) return val;
  if (/^\d{4}-\d{2}-\d{2}$/.test(val)) {
    return `${val}T00:00:00.000Z`;
  }
  return val;
});

export const CreateProjectDTOSchema = z.object({
  name: z.string().min(1, 'Name is required').max(200),
  description: z.string().max(1000).optional().nullable(),
  status: z.enum(['PLANNING', 'ACTIVE', 'ON_HOLD', 'COMPLETED', 'CANCELLED']).default('PLANNING'),
  startDate: DateTransform,
  endDate: DateTransform,
  color: z.string().optional(),
  progress: z.number().min(0).max(100).optional(),
  teamId: z.string().optional().nullable(),
})

export const UpdateProjectDTOSchema = z.object({
  name: z.string().min(1).max(200).optional(),
  description: z.string().max(1000).optional().nullable(),
  status: z.enum(['PLANNING', 'ACTIVE', 'ON_HOLD', 'COMPLETED', 'CANCELLED']).optional(),
  startDate: DateTransform,
  endDate: DateTransform,
  color: z.string().optional(),
  progress: z.number().min(0).max(100).optional(),
  teamId: z.string().optional().nullable(),
})

export type CreateProjectDTO = z.infer<typeof CreateProjectDTOSchema>
export type UpdateProjectDTO = z.infer<typeof UpdateProjectDTOSchema>

export interface ProjectResponseDTO {
  id: string
  userId: string
  name: string
  description: string | null
  status: string
  startDate: string | null
  endDate: string | null
  completedAt: string | null
  createdAt: string
  updatedAt: string
  color: string
  progress: number
  taskCount: number
}
