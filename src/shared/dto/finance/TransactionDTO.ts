import { TransactionType } from "@/shared/enums"

export interface CreateTransactionDTO {
  accountId: string
  type: TransactionType
  amount: number
  description?: string | null
  category?: string
  transactionDate?: string
  notes?: string | null
  toAccountId?: string | null
}

export interface UpdateTransactionDTO {
  accountId?: string
  type?: TransactionType
  amount?: number
  description?: string | null
  category?: string
  transactionDate?: string
  notes?: string | null
  toAccountId?: string | null
}

export interface TransactionResponseDTO {
  id: string
  userId: string
  accountId: string
  type: string
  amount: number
  description: string | null
  category: string
  transactionDate: Date
  notes: string | null
  toAccountId: string | null
  createdAt: Date
  updatedAt: Date
}

export interface TransactionFilterDTO {
  userId: string
  accountId?: string
  type?: string
  category?: string
  startDate?: string
  endDate?: string
  q?: string
  page?: number
  limit?: number
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
}
