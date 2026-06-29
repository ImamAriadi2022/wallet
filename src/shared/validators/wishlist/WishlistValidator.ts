import { z } from 'zod';

const DateTransformSchema = z.string().optional().nullable().transform(val => {
  if (!val) return val;
  if (/^\d{4}-\d{2}-\d{2}$/.test(val)) {
    return `${val}T00:00:00.000Z`;
  }
  return val;
});

const MarketplaceLinkSchema = z.object({
  name: z.string().min(1).max(200),
  url: z.string().min(1).max(500),
});

const OfflineStoreSchema = z.object({
  name: z.string().min(1).max(200),
  location: z.string().min(1).max(200),
  contact: z.string().max(100).optional(),
  notes: z.string().max(500).optional(),
});

export const CreateWishlistSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200),
  description: z.string().max(1000).optional().nullable(),
  targetPrice: z.number().min(0).default(0),
  currentPrice: z.number().min(0).default(0),
  savedAmount: z.number().min(0).default(0),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']).default('MEDIUM'),
  status: z.enum(['PLANNING', 'SAVING', 'READY_TO_BUY', 'PURCHASED', 'CANCELLED']).default('PLANNING'),
  purchaseTargetDate: DateTransformSchema,
  storeName: z.string().max(200).optional().nullable(),
  storeType: z.string().max(100).optional().nullable(),
  storeLocation: z.string().max(200).optional().nullable(),
  notes: z.string().max(1000).optional().nullable(),
  marketplaceLinks: z.array(MarketplaceLinkSchema).optional().default([]),
  offlineStore: OfflineStoreSchema.optional().nullable(),
});

export const UpdateWishlistSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().max(1000).optional().nullable(),
  targetPrice: z.number().min(0).optional(),
  currentPrice: z.number().min(0).optional(),
  savedAmount: z.number().min(0).optional(),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']).optional(),
  status: z.enum(['PLANNING', 'SAVING', 'READY_TO_BUY', 'PURCHASED', 'CANCELLED']).optional(),
  purchaseTargetDate: DateTransformSchema,
  storeName: z.string().max(200).optional().nullable(),
  storeType: z.string().max(100).optional().nullable(),
  storeLocation: z.string().max(200).optional().nullable(),
  notes: z.string().max(1000).optional().nullable(),
  marketplaceLinks: z.array(MarketplaceLinkSchema).optional(),
  offlineStore: OfflineStoreSchema.optional().nullable(),
});

export const WishlistLinkSchema = z.object({
  platform: z.enum(['TOKOPEDIA', 'SHOPEE', 'LAZADA', 'BLIBLI', 'TIKTOKSHOP', 'OFFLINE_STORE', 'OTHER']).default('OTHER'),
  url: z.string().min(1, 'URL is required').max(500),
});

export const WishlistLinkUpdateSchema = z.object({
  platform: z.enum(['TOKOPEDIA', 'SHOPEE', 'LAZADA', 'BLIBLI', 'TIKTOKSHOP', 'OFFLINE_STORE', 'OTHER']).optional(),
  url: z.string().min(1).max(500).optional(),
});

export const WishlistSavingSchema = z.object({
  amount: z.number().min(1, 'Amount must be positive'),
  accountId: z.string().uuid('Account ID is required'),
});

export type CreateWishlistInput = z.infer<typeof CreateWishlistSchema>;
export type UpdateWishlistInput = z.infer<typeof UpdateWishlistSchema>;
