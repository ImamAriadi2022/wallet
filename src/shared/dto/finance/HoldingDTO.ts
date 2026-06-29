import { HoldingType } from "@/shared/enums"

export interface CreateHoldingDTO {
  name: string
  type?: HoldingType
  quantity?: number
  averagePrice?: number
  currentPrice?: number
  notes?: string | null
}

export interface UpdateHoldingDTO {
  name?: string
  type?: HoldingType
  quantity?: number
  averagePrice?: number
  currentPrice?: number
  notes?: string | null
}

export interface HoldingResponseDTO {
  id: string
  userId: string
  name: string
  type: string
  quantity: number
  averagePrice: number
  currentPrice: number
  notes: string | null
  createdAt: Date
  updatedAt: Date
}

export interface HoldingFilterDTO {
  userId: string
  type?: string
  page?: number
  limit?: number
}
