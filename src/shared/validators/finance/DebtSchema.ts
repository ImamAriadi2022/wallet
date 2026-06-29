import { z } from 'zod'
import { DebtType, DebtStatus } from '@/shared/enums'

const DateTransform = z.string().optional().nullable().transform(val => {
  if (!val) return val
  if (/^\d{4}-\d{2}-\d{2}$/.test(val)) {
    return `${val}T00:00:00.000Z`
  }
  return val
})

const debtTypeValues = Object.values(DebtType) as [string, ...string[]]
const debtStatusValues = Object.values(DebtStatus) as [string, ...string[]]

export const CreateDebtSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  type: z.enum(debtTypeValues).default('DEBT'),
  amount: z.number().positive('Amount must be positive'),
  remainingAmount: z.number().min(0).default(0),
  dueDate: DateTransform,
  status: z.enum(debtStatusValues).default('ACTIVE'),
  notes: z.string().max(500).optional().nullable(),
})

export const UpdateDebtSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  type: z.enum(debtTypeValues).optional(),
  amount: z.number().positive().optional(),
  remainingAmount: z.number().min(0).optional(),
  dueDate: DateTransform,
  status: z.enum(debtStatusValues).optional(),
  notes: z.string().max(500).optional().nullable(),
})

export type CreateDebtSchemaType = z.infer<typeof CreateDebtSchema>
export type UpdateDebtSchemaType = z.infer<typeof UpdateDebtSchema>
