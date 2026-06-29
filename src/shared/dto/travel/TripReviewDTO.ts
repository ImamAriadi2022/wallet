export interface CreateTripReviewDTO {
  rating?: number
  review?: string | null
  totalSpent?: number
  lessonsLearned?: string | null
}

export interface UpdateTripReviewDTO {
  rating?: number
  review?: string | null
  totalSpent?: number
  lessonsLearned?: string | null
}

export interface TripReviewResponseDTO {
  id: string
  tripId: string
  rating: number
  review?: string | null
  totalSpent: number
  lessonsLearned?: string | null
  createdAt: string
  updatedAt: string
}
