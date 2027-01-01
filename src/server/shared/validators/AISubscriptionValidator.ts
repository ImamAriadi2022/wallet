import { z } from 'zod';

export const PlanSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  slug: z.string().min(1, 'Slug is required').max(50),
  description: z.string().max(500).optional(),
  price: z.number().min(0).default(0),
  durationDays: z.number().int().min(0).default(0),
  maxTeams: z.number().int().min(0).default(2),
  maxProjects: z.number().int().min(0).default(5),
  maxGoals: z.number().int().min(0).default(10),
  maxTrips: z.number().int().min(0).default(5),
  maxWishlist: z.number().int().min(0).default(10),
  isLifetime: z.boolean().default(false),
  isActive: z.boolean().default(true),
});

export const PlanUpdateSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  slug: z.string().min(1).max(50).optional(),
  description: z.string().max(500).optional(),
  price: z.number().min(0).optional(),
  durationDays: z.number().int().min(0).optional(),
  maxTeams: z.number().int().min(0).optional(),
  maxProjects: z.number().int().min(0).optional(),
  maxGoals: z.number().int().min(0).optional(),
  maxTrips: z.number().int().min(0).optional(),
  maxWishlist: z.number().int().min(0).optional(),
  isLifetime: z.boolean().optional(),
  isActive: z.boolean().optional(),
});

export const SubscriptionUpgradeSchema = z.object({
  planId: z.string().uuid('Invalid plan ID'),
  couponCode: z.string().optional(),
});

export const CouponSchema = z.object({
  code: z.string().min(1, 'Code is required').max(50),
  description: z.string().max(500).optional(),
  type: z.enum(['PERCENTAGE', 'FIXED']).default('PERCENTAGE'),
  value: z.number().min(0).default(0),
  maxUsage: z.number().int().min(1).default(1),
  expiresAt: z.string().datetime().optional(),
  isActive: z.boolean().default(true),
});

export const CouponUpdateSchema = z.object({
  description: z.string().max(500).optional(),
  type: z.enum(['PERCENTAGE', 'FIXED']).optional(),
  value: z.number().min(0).optional(),
  maxUsage: z.number().int().min(1).optional(),
  expiresAt: z.string().datetime().optional(),
  isActive: z.boolean().optional(),
});

export const CouponValidateSchema = z.object({
  code: z.string().min(1, 'Code is required'),
});
