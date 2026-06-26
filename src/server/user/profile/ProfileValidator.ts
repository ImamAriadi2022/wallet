import { z } from 'zod';

export const ProfileUpdateSchema = z.object({
  fullName: z.string().min(1, 'Full name is required').max(100).optional(),
  bio: z.string().max(500).optional().nullable(),
  avatar: z.string().url('Invalid avatar URL').optional().nullable(),
  phone: z.string().regex(/^\+?[\d\s\-()]{7,20}$/, 'Invalid phone number').optional().nullable(),
  dateOfBirth: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date format (YYYY-MM-DD)').optional().nullable(),
  timezone: z.string().min(1).optional(),
  language: z.string().min(2).max(10).optional(),
  country: z.string().min(2).max(100).optional().nullable(),
});

export type ProfileUpdateInput = z.infer<typeof ProfileUpdateSchema>;
