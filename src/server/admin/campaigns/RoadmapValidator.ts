import { z } from 'zod';

export const RoadmapFeatureSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200),
  description: z.string().max(2000).optional().nullable(),
  category: z.string().max(100).optional(),
});

export const RoadmapFeatureUpdateSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().max(2000).optional().nullable(),
  status: z.enum(['PLANNED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED']).optional(),
  category: z.string().max(100).optional(),
});

export const RoadmapVoteSchema = z.object({
  userId: z.string().uuid('Invalid user ID'),
  interest: z.enum(['INTERESTED', 'NOT_INTERESTED']),
});

export type RoadmapFeatureInput = z.infer<typeof RoadmapFeatureSchema>;
export type RoadmapFeatureUpdateInput = z.infer<typeof RoadmapFeatureUpdateSchema>;
export type RoadmapVoteInput = z.infer<typeof RoadmapVoteSchema>;
