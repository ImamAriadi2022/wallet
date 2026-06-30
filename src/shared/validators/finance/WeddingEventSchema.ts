import { z } from 'zod'

const DateTransform = z.string().transform(val => {
  if (/^\d{4}-\d{2}-\d{2}$/.test(val)) {
    return `${val}T00:00:00.000Z`
  }
  return val
})

export const CreateWeddingEventSchema = z.object({
  personName: z.string().min(1, 'Name is required').max(100),
  eventType: z.string().min(1).max(50),
  eventDate: DateTransform,
  location: z.string().min(1).max(200),
  amount: z.number().positive('Amount must be positive'),
  accountId: z.string().min(1),
  notes: z.string().max(500).optional().nullable(),
})

export const UpdateWeddingEventSchema = z.object({
  personName: z.string().min(1).max(100).optional(),
  eventType: z.string().min(1).max(50).optional(),
  eventDate: DateTransform.optional(),
  location: z.string().min(1).max(200).optional(),
  amount: z.number().positive().optional(),
  accountId: z.string().min(1).optional(),
  notes: z.string().max(500).optional().nullable(),
})

export type CreateWeddingEventSchemaType = z.infer<typeof CreateWeddingEventSchema>
export type UpdateWeddingEventSchemaType = z.infer<typeof UpdateWeddingEventSchema>
