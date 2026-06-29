import { z } from 'zod'
import { AccountType } from '@/shared/enums'

const accountTypeValues = Object.values(AccountType) as [string, ...string[]]

export const CreateAccountSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  type: z.enum(accountTypeValues).default('CASH'),
  balance: z.number().min(0).default(0),
  currency: z.string().min(1).max(10).default('USD'),
  color: z.string().default('#6366f1'),
  icon: z.string().default('wallet'),
  isArchived: z.boolean().default(false),
})

export const UpdateAccountSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  type: z.enum(accountTypeValues).optional(),
  balance: z.number().min(0).optional(),
  currency: z.string().min(1).max(10).optional(),
  color: z.string().optional(),
  icon: z.string().optional(),
  isArchived: z.boolean().optional(),
})

export type CreateAccountSchemaType = z.infer<typeof CreateAccountSchema>
export type UpdateAccountSchemaType = z.infer<typeof UpdateAccountSchema>
