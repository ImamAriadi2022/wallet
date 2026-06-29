export interface CreateTripAgendaDTO {
  title: string
  description?: string | null
  location?: string | null
  agendaDate?: string | null
  startTime?: string | null
  endTime?: string | null
  notes?: string | null
}

export interface UpdateTripAgendaDTO {
  title?: string
  description?: string | null
  location?: string | null
  agendaDate?: string | null
  startTime?: string | null
  endTime?: string | null
  notes?: string | null
}

export interface TripAgendaResponseDTO {
  id: string
  tripId: string
  title: string
  description?: string | null
  location?: string | null
  agendaDate?: string | null
  startTime?: string | null
  endTime?: string | null
  notes?: string | null
  createdAt: string
  updatedAt: string
}
