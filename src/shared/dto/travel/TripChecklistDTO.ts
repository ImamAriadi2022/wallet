export interface CreateTripChecklistDTO {
  title: string
  category?: string
  isCompleted?: boolean
  notes?: string | null
}

export interface UpdateTripChecklistDTO {
  title?: string
  category?: string
  isCompleted?: boolean
  notes?: string | null
}

export interface TripChecklistResponseDTO {
  id: string
  tripId: string
  title: string
  category: string
  isCompleted: boolean
  notes?: string | null
  createdAt: string
  updatedAt: string
}
