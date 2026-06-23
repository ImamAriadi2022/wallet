import { z } from 'zod';

export const TeamSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  description: z.string().max(500).optional().nullable(),
});

export const TeamUpdateSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  description: z.string().max(500).optional().nullable(),
  isActive: z.boolean().optional(),
});

export const TeamJoinSchema = z.object({
  inviteCode: z.string().min(1, 'Invite code is required'),
});

export const TeamMemberUpdateSchema = z.object({
  role: z.enum(['ADMIN', 'MEMBER', 'VIEWER']),
});

export const FeedbackSchema = z.object({
  category: z.enum(['BUG', 'FEATURE_REQUEST', 'UI_UX', 'PERFORMANCE', 'GENERAL', 'OTHER']).default('GENERAL'),
  title: z.string().min(1, 'Title is required').max(200),
  message: z.string().min(1, 'Message is required').max(2000),
});

export const FeedbackUpdateSchema = z.object({
  category: z.enum(['BUG', 'FEATURE_REQUEST', 'UI_UX', 'PERFORMANCE', 'GENERAL', 'OTHER']).optional(),
  title: z.string().min(1).max(200).optional(),
  message: z.string().min(1).max(2000).optional(),
});

export const FeedbackAdminUpdateSchema = z.object({
  status: z.enum(['OPEN', 'UNDER_REVIEW', 'PLANNED', 'COMPLETED', 'REJECTED']).optional(),
  adminResponse: z.string().max(2000).optional().nullable(),
});

export const SurveySchema = z.object({
  title: z.string().min(1, 'Title is required').max(200),
  description: z.string().max(1000).optional().nullable(),
  isActive: z.boolean().default(true),
  startDate: z.string().datetime().optional().nullable(),
  endDate: z.string().datetime().optional().nullable(),
});

export const SurveyUpdateSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().max(1000).optional().nullable(),
  isActive: z.boolean().optional(),
  startDate: z.string().datetime().optional().nullable(),
  endDate: z.string().datetime().optional().nullable(),
});

export const SurveyQuestionSchema = z.object({
  question: z.string().min(1, 'Question is required').max(500),
  type: z.enum(['TEXT', 'TEXTAREA', 'RATING', 'BOOLEAN', 'MULTIPLE_CHOICE', 'SINGLE_CHOICE']).default('TEXT'),
  required: z.boolean().default(true),
  sortOrder: z.number().int().min(0).default(0),
});

export const SurveyQuestionUpdateSchema = z.object({
  question: z.string().min(1).max(500).optional(),
  type: z.enum(['TEXT', 'TEXTAREA', 'RATING', 'BOOLEAN', 'MULTIPLE_CHOICE', 'SINGLE_CHOICE']).optional(),
  required: z.boolean().optional(),
  sortOrder: z.number().int().min(0).optional(),
});

export const SurveyRespondSchema = z.object({
  answers: z.array(z.object({
    questionId: z.string().uuid(),
    answer: z.string().min(1, 'Answer is required'),
  })).min(1, 'At least one answer is required'),
});

export const TestimonialSchema = z.object({
  message: z.string().min(1, 'Message is required').max(2000),
  rating: z.number().int().min(1).max(5).default(5),
  socialLink: z.string().max(500).optional().nullable(),
});

export const TestimonialUpdateSchema = z.object({
  message: z.string().min(1).max(2000).optional(),
  rating: z.number().int().min(1).max(5).optional(),
  socialLink: z.string().max(500).optional().nullable(),
});

export const TestimonialAdminUpdateSchema = z.object({
  status: z.enum(['PENDING', 'APPROVED', 'REJECTED', 'HIDDEN']),
});

export const CampaignSchema = z.object({
  name: z.string().min(1, 'Name is required').max(200),
  type: z.enum(['FEEDBACK', 'TESTIMONIAL', 'SURVEY', 'ANNOUNCEMENT']).default('FEEDBACK'),
  isActive: z.boolean().default(true),
  startDate: z.string().datetime().optional().nullable(),
  endDate: z.string().datetime().optional().nullable(),
  targetAudience: z.enum(['ALL_USERS', 'NEW_USERS', 'ACTIVE_USERS', 'PREMIUM_USERS']).default('ALL_USERS'),
});

export const CampaignUpdateSchema = z.object({
  name: z.string().min(1).max(200).optional(),
  type: z.enum(['FEEDBACK', 'TESTIMONIAL', 'SURVEY', 'ANNOUNCEMENT']).optional(),
  isActive: z.boolean().optional(),
  startDate: z.string().datetime().optional().nullable(),
  endDate: z.string().datetime().optional().nullable(),
  targetAudience: z.enum(['ALL_USERS', 'NEW_USERS', 'ACTIVE_USERS', 'PREMIUM_USERS']).optional(),
});

export type TeamInput = z.infer<typeof TeamSchema>;
export type TeamUpdateInput = z.infer<typeof TeamUpdateSchema>;
export type TeamJoinInput = z.infer<typeof TeamJoinSchema>;
export type TeamMemberUpdateInput = z.infer<typeof TeamMemberUpdateSchema>;
export type FeedbackInput = z.infer<typeof FeedbackSchema>;
export type FeedbackUpdateInput = z.infer<typeof FeedbackUpdateSchema>;
export type FeedbackAdminUpdateInput = z.infer<typeof FeedbackAdminUpdateSchema>;
export type SurveyInput = z.infer<typeof SurveySchema>;
export type SurveyUpdateInput = z.infer<typeof SurveyUpdateSchema>;
export type SurveyQuestionInput = z.infer<typeof SurveyQuestionSchema>;
export type SurveyQuestionUpdateInput = z.infer<typeof SurveyQuestionUpdateSchema>;
export type SurveyRespondInput = z.infer<typeof SurveyRespondSchema>;
export type TestimonialInput = z.infer<typeof TestimonialSchema>;
export type TestimonialUpdateInput = z.infer<typeof TestimonialUpdateSchema>;
export type TestimonialAdminUpdateInput = z.infer<typeof TestimonialAdminUpdateSchema>;
export type CampaignInput = z.infer<typeof CampaignSchema>;
export type CampaignUpdateInput = z.infer<typeof CampaignUpdateSchema>;
