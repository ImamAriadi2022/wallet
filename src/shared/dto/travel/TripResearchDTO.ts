export interface CreateTripResearchDTO {
  title: string
  type?: string
  provider?: string | null
  price?: number
  url?: string | null
  notes?: string | null
}

export interface UpdateTripResearchDTO {
  title?: string
  type?: string
  provider?: string | null
  price?: number
  url?: string | null
  notes?: string | null
}

export interface TripResearchResponseDTO {
  id: string
  tripId: string
  title: string
  type: string
  provider?: string | null
  price: number
  url?: string | null
  notes?: string | null
  createdAt: string
  updatedAt: string
}
