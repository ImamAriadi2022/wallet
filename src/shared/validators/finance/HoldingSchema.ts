import { z } from 'zod'
import { HoldingType } from '@/shared/enums'

const holdingTypeValues = Object.values(HoldingType) as [string, ...string[]]

export const CreateHoldingSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  type: z.enum(holdingTypeValues).default('OTHER'),
  quantity: z.number().min(0).default(0),
  averagePrice: z.number().min(0).default(0),
  currentPrice: z.number().min(0).default(0),
  notes: z.string().max(500).optional().nullable(),
})

export const UpdateHoldingSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  type: z.enum(holdingTypeValues).optional(),
  quantity: z.number().min(0).optional(),
  averagePrice: z.number().min(0).optional(),
  currentPrice: z.number().min(0).optional(),
  notes: z.string().max(500).optional().nullable(),
})

export type CreateHoldingSchemaType = z.infer<typeof CreateHoldingSchema>
export type UpdateHoldingSchemaType = z.infer<typeof UpdateHoldingSchema>
