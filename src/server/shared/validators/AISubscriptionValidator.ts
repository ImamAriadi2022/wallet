import { z } from 'zod';

export const PlanSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  slug: z.string().min(1, 'Slug is required').max(50),
  description: z.string().max(500).optional(),
  price: z.number().min(0).default(0),
  durationDays: z.number().int().min(0).default(0),
  dailyAIQuota: z.number().int().min(0).default(3),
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
  dailyAIQuota: z.number().int().min(0).optional(),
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

export const AIExecutionSchema = z.object({
  feature: z.enum(['TASK_BREAKDOWN', 'GOAL_ROADMAP', 'TRAVEL_PLANNER', 'WISHLIST_SAVING_PLAN', 'FINANCIAL_ADVISOR', 'PROJECT_MILESTONE', 'OTHER']).default('OTHER'),
  promptType: z.string().max(100).optional().nullable(),
  input: z.string().max(10000).optional().default(''),
});

export const AIFeedbackSchema = z.object({
  feature: z.enum(['TASK_BREAKDOWN', 'GOAL_ROADMAP', 'TRAVEL_PLANNER', 'WISHLIST_SAVING_PLAN', 'FINANCIAL_ADVISOR', 'PROJECT_MILESTONE', 'OTHER']).default('OTHER'),
  originalPrompt: z.string().max(5000).optional(),
  originalResponse: z.string().max(10000).optional(),
  editedResponse: z.string().max(10000).optional(),
  feedback: z.string().max(2000).optional(),
  rating: z.number().int().min(1).max(5).default(5),
});

export const PromptRegistrySchema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  feature: z.enum(['TASK_BREAKDOWN', 'GOAL_ROADMAP', 'TRAVEL_PLANNER', 'WISHLIST_SAVING_PLAN', 'FINANCIAL_ADVISOR', 'PROJECT_MILESTONE', 'OTHER']).default('OTHER'),
  promptTemplate: z.string().min(1, 'Prompt template is required').max(10000),
  version: z.number().int().min(1).default(1),
  isActive: z.boolean().default(true),
});

export const PromptRegistryUpdateSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  feature: z.enum(['TASK_BREAKDOWN', 'GOAL_ROADMAP', 'TRAVEL_PLANNER', 'WISHLIST_SAVING_PLAN', 'FINANCIAL_ADVISOR', 'PROJECT_MILESTONE', 'OTHER']).optional(),
  promptTemplate: z.string().min(1).max(10000).optional(),
  version: z.number().int().min(1).optional(),
  isActive: z.boolean().optional(),
});
