import { z } from 'zod'

const DateTransform = z.string().optional().nullable().transform(val => {
  if (!val) return val;
  if (/^\d{4}-\d{2}-\d{2}$/.test(val)) {
    return `${val}T00:00:00.000Z`;
  }
  return val;
});

export const CreateGoalDTOSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200),
  description: z.string().max(1000).optional().nullable(),
  category: z.enum(['FINANCE', 'CAREER', 'EDUCATION', 'TRAVEL', 'HEALTH', 'PROJECT', 'PERSONAL', 'OTHER']).default('OTHER'),
  targetValue: z.number().min(0).default(0),
  currentValue: z.number().min(0).default(0),
  targetDate: DateTransform,
  status: z.enum(['ACTIVE', 'COMPLETED', 'CANCELLED', 'PAUSED']).default('ACTIVE'),
  notes: z.string().optional().nullable(),
  color: z.string().optional(),
  icon: z.string().optional(),
  linkedAccountId: z.string().optional(),
  savingsType: z.enum(['FISIK', 'SALDO', 'REKSA_DANA', 'SAHAM', 'CRYPTO']).optional(),
})

export const UpdateGoalDTOSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().max(1000).optional().nullable(),
  category: z.enum(['FINANCE', 'CAREER', 'EDUCATION', 'TRAVEL', 'HEALTH', 'PROJECT', 'PERSONAL', 'OTHER']).optional(),
  targetValue: z.number().min(0).optional(),
  currentValue: z.number().min(0).optional(),
  targetDate: DateTransform,
  status: z.enum(['ACTIVE', 'COMPLETED', 'CANCELLED', 'PAUSED']).optional(),
  notes: z.string().optional().nullable(),
  color: z.string().optional(),
  icon: z.string().optional(),
  savingsType: z.enum(['FISIK', 'SALDO', 'REKSA_DANA', 'SAHAM', 'CRYPTO']).optional(),
})

export type CreateGoalDTO = z.infer<typeof CreateGoalDTOSchema>
export type UpdateGoalDTO = z.infer<typeof UpdateGoalDTOSchema>

export interface GoalResponseDTO {
  id: string
  userId: string
  title: string
  description: string | null
  category: string
  targetValue: number
  currentValue: number
  targetDate: string | null
  status: string
  createdAt: string
  updatedAt: string
  notes: string | null
  color: string
  icon: string
  milestones: GoalMilestoneResponseDTO[]
}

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

export interface GoalFilterDTO {
  userId: string
  category?: string
  status?: string
}
