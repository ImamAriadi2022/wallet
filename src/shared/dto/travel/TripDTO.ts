export interface TripChecklistItemDTO {
  id: string
  title: string
  category: string
  isCompleted: boolean
  notes?: string | null
}

export interface TripResearchItemDTO {
  id: string
  title: string
  type: string
  provider?: string | null
  price: number
  url?: string | null
  notes?: string | null
}

export interface TripAgendaItemDTO {
  id: string
  title: string
  description?: string | null
  location?: string | null
  agendaDate?: string | null
  startTime?: string | null
  endTime?: string | null
  notes?: string | null
}

export interface TripReviewDTO {
  rating: number
  review?: string | null
  totalSpent: number
  lessonsLearned?: string | null
}

export interface CreateTripDTO {
  title: string
  destination?: string | null
  description?: string | null
  status?: string
  startDate?: string | null
  endDate?: string | null
  budget?: number
  savedAmount?: number
  actualExpense?: number
  notes?: string | null
}

export interface UpdateTripDTO {
  title?: string
  destination?: string | null
  description?: string | null
  status?: string
  startDate?: string | null
  endDate?: string | null
  budget?: number
  savedAmount?: number
  actualExpense?: number
  notes?: string | null
}

export interface TripResponseDTO {
  id: string
  userId: string
  title: string
  destination?: string | null
  description?: string | null
  status: string
  startDate?: string | null
  endDate?: string | null
  budget: number
  savedAmount: number
  actualExpense: number
  notes?: string | null
  createdAt: string
  updatedAt: string
  checklists?: TripChecklistItemDTO[]
  research?: TripResearchItemDTO[]
  agendas?: TripAgendaItemDTO[]
  review?: TripReviewDTO | null
}

export interface TripFilterDTO {
  status?: string
  destination?: string
  startDate?: string
  endDate?: string
}
