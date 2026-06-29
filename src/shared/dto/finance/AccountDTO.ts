import { AccountType } from "@/shared/enums"

export interface CreateAccountDTO {
  name: string
  type?: AccountType
  balance?: number
  currency?: string
  color?: string
  icon?: string
  isArchived?: boolean
}

export interface UpdateAccountDTO {
  name?: string
  type?: AccountType
  balance?: number
  currency?: string
  color?: string
  icon?: string
  isArchived?: boolean
}

export interface AccountResponseDTO {
  id: string
  userId: string
  name: string
  type: string
  balance: number
  currency: string
  color: string
  icon: string
  isArchived: boolean
  createdAt: Date
  updatedAt: Date
}

export interface AccountFilterDTO {
  userId: string
  isArchived?: boolean
  page?: number
  limit?: number
}
