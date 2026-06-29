import { z } from 'zod'

export const CreateGoalMilestoneDTOSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200),
  description: z.string().max(500).optional().nullable(),
  isCompleted: z.boolean().default(false),
  order: z.number().int().min(0).default(0),
})

export const UpdateGoalMilestoneDTOSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().max(500).optional().nullable(),
  isCompleted: z.boolean().optional(),
  order: z.number().int().min(0).optional(),
})

export type CreateGoalMilestoneDTO = z.infer<typeof CreateGoalMilestoneDTOSchema>
export type UpdateGoalMilestoneDTO = z.infer<typeof UpdateGoalMilestoneDTOSchema>

export interface GoalMilestoneResponseDTO {
  id: string
  goalId: string
  title: string
  description: string | null
  isCompleted: boolean
  completedAt: string | null
  order: number
  createdAt: string
  updatedAt: string
}
