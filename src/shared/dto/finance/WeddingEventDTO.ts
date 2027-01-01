export interface CreateWeddingEventDTO {
  personName: string
  eventType: string
  eventDate: string
  location: string
  amount: number
  accountId: string
  notes?: string | null
}

export interface UpdateWeddingEventDTO {
  personName?: string
  eventType?: string
  eventDate?: string
  location?: string
  amount?: number
  accountId?: string
  notes?: string | null
}
