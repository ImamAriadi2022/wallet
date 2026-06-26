import { z } from 'zod';

export const AccountSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  type: z.enum(['CASH', 'BANK', 'EWALLET', 'INVESTMENT', 'CRYPTO', 'OTHER', 'PHYSICAL_CASH', 'DIGITAL_BALANCE', 'DIGITAL_SAVINGS', 'US_STOCK']).default('CASH'),
  balance: z.number().min(0).default(0),
  currency: z.string().min(1).max(10).default('USD'),
  color: z.string().default('#6366f1'),
  icon: z.string().default('wallet'),
  isArchived: z.boolean().default(false),
});

export const AccountUpdateSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  type: z.enum(['CASH', 'BANK', 'EWALLET', 'INVESTMENT', 'CRYPTO', 'OTHER', 'PHYSICAL_CASH', 'DIGITAL_BALANCE', 'DIGITAL_SAVINGS', 'US_STOCK']).optional(),
  currency: z.string().min(1).max(10).optional(),
  color: z.string().optional(),
  icon: z.string().optional(),
  isArchived: z.boolean().optional(),
});

export const TransactionSchema = z.object({
  accountId: z.string().uuid('Invalid account ID'),
  type: z.enum(['INCOME', 'EXPENSE', 'TRANSFER']),
  amount: z.number().positive('Amount must be positive'),
  description: z.string().max(200).optional().nullable(),
  category: z.string().min(1).max(100).default('Other'),
  transactionDate: z.string().optional(),
  notes: z.string().max(500).optional().nullable(),
  toAccountId: z.string().uuid('Invalid target account ID').optional().nullable(),
});

export const TransactionUpdateSchema = z.object({
  accountId: z.string().uuid().optional(),
  type: z.enum(['INCOME', 'EXPENSE', 'TRANSFER']).optional(),
  amount: z.number().positive().optional(),
  description: z.string().max(200).optional().nullable(),
  category: z.string().min(1).max(100).optional(),
  transactionDate: z.string().optional(),
  notes: z.string().max(500).optional().nullable(),
  toAccountId: z.string().uuid().optional().nullable(),
});

export const HoldingSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  type: z.enum(['GOLD', 'CRYPTO', 'STOCK', 'MUTUAL_FUND', 'PROPERTY', 'OTHER', 'US_STOCK']).default('OTHER'),
  assetType: z.enum(['GOLD', 'CRYPTO', 'STOCK', 'MUTUAL_FUND', 'PROPERTY', 'OTHER', 'US_STOCK']).optional(),
  quantity: z.number().min(0).default(0),
  averagePrice: z.number().min(0).default(0),
  averageBuyPrice: z.number().min(0).optional(),
  currentPrice: z.number().min(0).default(0),
  notes: z.string().max(500).optional().nullable(),
  symbol: z.string().max(50).optional().nullable(),
});

export const HoldingUpdateSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  type: z.enum(['GOLD', 'CRYPTO', 'STOCK', 'MUTUAL_FUND', 'PROPERTY', 'OTHER', 'US_STOCK']).optional(),
  assetType: z.enum(['GOLD', 'CRYPTO', 'STOCK', 'MUTUAL_FUND', 'PROPERTY', 'OTHER', 'US_STOCK']).optional(),
  quantity: z.number().min(0).optional(),
  averagePrice: z.number().min(0).optional(),
  averageBuyPrice: z.number().min(0).optional(),
  currentPrice: z.number().min(0).optional(),
  notes: z.string().max(500).optional().nullable(),
  symbol: z.string().max(50).optional().nullable(),
});

export const DebtSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  type: z.enum(['DEBT', 'RECEIVABLE', 'HUTANG', 'PIUTANG']).default('DEBT'),
  amount: z.number().positive('Amount must be positive'),
  remainingAmount: z.number().min(0).default(0),
  dueDate: z.string().optional().nullable(),
  status: z.enum(['ACTIVE', 'PAID', 'OVERDUE']).default('ACTIVE'),
  notes: z.string().max(500).optional().nullable(),
});

export const DebtUpdateSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  type: z.enum(['DEBT', 'RECEIVABLE', 'HUTANG', 'PIUTANG']).optional(),
  amount: z.number().positive().optional(),
  remainingAmount: z.number().min(0).optional(),
  dueDate: z.string().optional().nullable(),
  status: z.enum(['ACTIVE', 'PAID', 'OVERDUE']).optional(),
  notes: z.string().max(500).optional().nullable(),
});

export type AccountInput = z.infer<typeof AccountSchema>;
export type AccountUpdateInput = z.infer<typeof AccountUpdateSchema>;
export type TransactionInput = z.infer<typeof TransactionSchema>;
export type TransactionUpdateInput = z.infer<typeof TransactionUpdateSchema>;
export type HoldingInput = z.infer<typeof HoldingSchema>;
export type HoldingUpdateInput = z.infer<typeof HoldingUpdateSchema>;
export type DebtInput = z.infer<typeof DebtSchema>;
export type DebtUpdateInput = z.infer<typeof DebtUpdateSchema>;
