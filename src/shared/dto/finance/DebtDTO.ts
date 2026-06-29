import { DebtType, DebtStatus } from "@/shared/enums"

export interface CreateDebtDTO {
  name: string
  type?: DebtType
  amount: number
  remainingAmount?: number
  dueDate?: string | null
  status?: DebtStatus
  notes?: string | null
}

export interface UpdateDebtDTO {
  name?: string
  type?: DebtType
  amount?: number
  remainingAmount?: number
  dueDate?: string | null
  status?: DebtStatus
  notes?: string | null
}

export interface DebtResponseDTO {
  id: string
  userId: string
  name: string
  type: string
  amount: number
  remainingAmount: number
  dueDate: Date | null
  status: string
  notes: string | null
  createdAt: Date
  updatedAt: Date
}

export interface DebtFilterDTO {
  userId: string
  type?: string
  status?: string
  page?: number
  limit?: number
}
