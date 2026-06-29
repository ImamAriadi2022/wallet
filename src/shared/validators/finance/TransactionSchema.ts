import { z } from 'zod'
import { TransactionType } from '@/shared/enums'

const DateTransform = z.string().optional().transform(val => {
  if (!val) return val
  if (/^\d{4}-\d{2}-\d{2}$/.test(val)) {
    return `${val}T00:00:00.000Z`
  }
  return val
})

const transactionTypeValues = Object.values(TransactionType) as [string, ...string[]]

export const CreateTransactionSchema = z.object({
  accountId: z.string().uuid('Invalid account ID'),
  type: z.enum(transactionTypeValues),
  amount: z.number().positive('Amount must be positive'),
  description: z.string().max(200).optional().nullable(),
  category: z.string().min(1).max(100).default('Other'),
  transactionDate: DateTransform,
  notes: z.string().max(500).optional().nullable(),
  toAccountId: z.string().uuid('Invalid target account ID').optional().nullable(),
})

export const UpdateTransactionSchema = z.object({
  accountId: z.string().uuid().optional(),
  type: z.enum(transactionTypeValues).optional(),
  amount: z.number().positive().optional(),
  description: z.string().max(200).optional().nullable(),
  category: z.string().min(1).max(100).optional(),
  transactionDate: DateTransform,
  notes: z.string().max(500).optional().nullable(),
  toAccountId: z.string().uuid().optional().nullable(),
})

export type CreateTransactionSchemaType = z.infer<typeof CreateTransactionSchema>
export type UpdateTransactionSchemaType = z.infer<typeof UpdateTransactionSchema>
