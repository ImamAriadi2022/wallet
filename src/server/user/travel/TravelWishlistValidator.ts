import { z } from 'zod';

const DateTransformSchema = z.string().optional().nullable().transform(val => {
  if (!val) return val;
  if (/^\d{4}-\d{2}-\d{2}$/.test(val)) {
    return `${val}T00:00:00.000Z`;
  }
  return val;
});

export const TripSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200).optional(),
  name: z.string().min(1).max(200).optional(),
  destination: z.string().max(200).optional().nullable(),
  description: z.string().max(1000).optional().nullable(),
  status: z.enum(['PLANNING', 'SAVING', 'READY', 'ACTIVE', 'COMPLETED', 'CANCELLED', 'Planning', 'Saving', 'Ready', 'Active', 'Completed', 'Archived', 'ARCHIVED']).default('PLANNING'),
  startDate: DateTransformSchema,
  endDate: DateTransformSchema,
  budget: z.number().min(0).default(0),
  savedAmount: z.number().min(0).default(0),
  savings: z.number().min(0).optional(),
  actualExpense: z.number().min(0).default(0),
  spent: z.number().min(0).optional(),
  notes: z.string().max(1000).optional().nullable(),
});

export const TripUpdateSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  name: z.string().min(1).max(200).optional(),
  destination: z.string().max(200).optional().nullable(),
  description: z.string().max(1000).optional().nullable(),
  status: z.enum(['PLANNING', 'SAVING', 'READY', 'ACTIVE', 'COMPLETED', 'CANCELLED', 'Planning', 'Saving', 'Ready', 'Active', 'Completed', 'Archived', 'ARCHIVED']).optional(),
  startDate: DateTransformSchema,
  endDate: DateTransformSchema,
  budget: z.number().min(0).optional(),
  savedAmount: z.number().min(0).optional(),
  savings: z.number().min(0).optional(),
  actualExpense: z.number().min(0).optional(),
  spent: z.number().min(0).optional(),
  notes: z.string().max(1000).optional().nullable(),
});

export const TripChecklistSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200),
  category: z.enum(['DOCUMENT', 'CLOTHING', 'ELECTRONIC', 'HEALTH', 'TRANSPORT', 'OTHER']).default('OTHER'),
  isCompleted: z.boolean().default(false),
  notes: z.string().max(500).optional().nullable(),
});

export const TripChecklistUpdateSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  category: z.enum(['DOCUMENT', 'CLOTHING', 'ELECTRONIC', 'HEALTH', 'TRANSPORT', 'OTHER']).optional(),
  isCompleted: z.boolean().optional(),
  notes: z.string().max(500).optional().nullable(),
});

export const TripResearchSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200),
  type: z.enum(['TRAIN', 'BUS', 'FLIGHT', 'HOTEL', 'RENTAL', 'ATTRACTION', 'FOOD', 'OTHER']).default('OTHER'),
  provider: z.string().max(200).optional().nullable(),
  price: z.number().min(0).default(0),
  url: z.string().max(500).optional().nullable(),
  notes: z.string().max(500).optional().nullable(),
});

export const TripResearchUpdateSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  type: z.enum(['TRAIN', 'BUS', 'FLIGHT', 'HOTEL', 'RENTAL', 'ATTRACTION', 'FOOD', 'OTHER']).optional(),
  provider: z.string().max(200).optional().nullable(),
  price: z.number().min(0).optional(),
  url: z.string().max(500).optional().nullable(),
  notes: z.string().max(500).optional().nullable(),
});

export const TripAgendaSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200),
  description: z.string().max(500).optional().nullable(),
  location: z.string().max(200).optional().nullable(),
  agendaDate: z.string().optional().nullable(),
  startTime: z.string().optional().nullable(),
  endTime: z.string().optional().nullable(),
  notes: z.string().max(500).optional().nullable(),
});

export const TripAgendaUpdateSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().max(500).optional().nullable(),
  location: z.string().max(200).optional().nullable(),
  agendaDate: z.string().optional().nullable(),
  startTime: z.string().optional().nullable(),
  endTime: z.string().optional().nullable(),
  notes: z.string().max(500).optional().nullable(),
});

export const TripReviewSchema = z.object({
  rating: z.number().int().min(1).max(5).default(5),
  review: z.string().max(2000).optional().nullable(),
  totalSpent: z.number().min(0).default(0),
  lessonsLearned: z.string().max(2000).optional().nullable(),
});

export const TripReviewUpdateSchema = z.object({
  rating: z.number().int().min(1).max(5).optional(),
  review: z.string().max(2000).optional().nullable(),
  totalSpent: z.number().min(0).optional(),
  lessonsLearned: z.string().max(2000).optional().nullable(),
});

export const WishlistSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200).optional(),
  name: z.string().min(1).max(200).optional(),
  description: z.string().max(1000).optional().nullable(),
  targetPrice: z.number().min(0).default(0),
  estimatedPrice: z.number().min(0).optional(),
  currentPrice: z.number().min(0).default(0),
  savedAmount: z.number().min(0).default(0),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']).default('MEDIUM'),
  status: z.enum(['PLANNING', 'SAVING', 'READY_TO_BUY', 'PURCHASED', 'CANCELLED']).default('PLANNING'),
  isPurchased: z.boolean().optional(),
  purchaseTargetDate: DateTransformSchema,
  storeName: z.string().max(200).optional().nullable(),
  storeType: z.string().max(100).optional().nullable(),
  category: z.string().max(100).optional().nullable(),
  storeLocation: z.string().max(200).optional().nullable(),
  notes: z.string().max(1000).optional().nullable(),
  marketplaceLinks: z.any().optional(),
  offlineStore: z.any().optional(),
});

export const WishlistUpdateSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  name: z.string().min(1).max(200).optional(),
  description: z.string().max(1000).optional().nullable(),
  targetPrice: z.number().min(0).optional(),
  estimatedPrice: z.number().min(0).optional(),
  currentPrice: z.number().min(0).optional(),
  savedAmount: z.number().min(0).optional(),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']).optional(),
  status: z.enum(['PLANNING', 'SAVING', 'READY_TO_BUY', 'PURCHASED', 'CANCELLED']).optional(),
  isPurchased: z.boolean().optional(),
  purchaseTargetDate: DateTransformSchema,
  storeName: z.string().max(200).optional().nullable(),
  storeType: z.string().max(100).optional().nullable(),
  category: z.string().max(100).optional().nullable(),
  storeLocation: z.string().max(200).optional().nullable(),
  notes: z.string().max(1000).optional().nullable(),
  marketplaceLinks: z.any().optional(),
  offlineStore: z.any().optional(),
});

export const WishlistLinkSchema = z.object({
  platform: z.enum(['TOKOPEDIA', 'SHOPEE', 'LAZADA', 'BLIBLI', 'TIKTOKSHOP', 'OFFLINE_STORE', 'OTHER']).default('OTHER'),
  url: z.string().min(1, 'URL is required').max(500),
});

export const WishlistLinkUpdateSchema = z.object({
  platform: z.enum(['TOKOPEDIA', 'SHOPEE', 'LAZADA', 'BLIBLI', 'TIKTOKSHOP', 'OFFLINE_STORE', 'OTHER']).optional(),
  url: z.string().min(1).max(500).optional(),
});

export const TripSavingSchema = z.object({
  amount: z.number().min(1, 'Amount must be positive'),
  accountId: z.string().uuid('Account ID is required'),
});

export const WishlistSavingSchema = z.object({
  amount: z.number().min(1, 'Amount must be positive'),
  accountId: z.string().uuid('Account ID is required'),
});

export type TripInput = z.infer<typeof TripSchema>;
export type TripUpdateInput = z.infer<typeof TripUpdateSchema>;
export type TripChecklistInput = z.infer<typeof TripChecklistSchema>;
export type TripChecklistUpdateInput = z.infer<typeof TripChecklistUpdateSchema>;
export type TripResearchInput = z.infer<typeof TripResearchSchema>;
export type TripResearchUpdateInput = z.infer<typeof TripResearchUpdateSchema>;
export type TripAgendaInput = z.infer<typeof TripAgendaSchema>;
export type TripAgendaUpdateInput = z.infer<typeof TripAgendaUpdateSchema>;
export type TripReviewInput = z.infer<typeof TripReviewSchema>;
export type TripReviewUpdateInput = z.infer<typeof TripReviewUpdateSchema>;
export type WishlistInput = z.infer<typeof WishlistSchema>;
export type WishlistUpdateInput = z.infer<typeof WishlistUpdateSchema>;
export type WishlistLinkInput = z.infer<typeof WishlistLinkSchema>;
export type WishlistLinkUpdateInput = z.infer<typeof WishlistLinkUpdateSchema>;
export type TripSavingInput = z.infer<typeof TripSavingSchema>;
export type WishlistSavingInput = z.infer<typeof WishlistSavingSchema>;
