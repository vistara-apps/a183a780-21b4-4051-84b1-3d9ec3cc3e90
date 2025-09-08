import { z } from 'zod';

// Feedback validation schema
export const createFeedbackSchema = z.object({
  title: z
    .string()
    .min(5, 'Title must be at least 5 characters')
    .max(100, 'Title must be less than 100 characters')
    .trim(),
  description: z
    .string()
    .min(10, 'Description must be at least 10 characters')
    .max(1000, 'Description must be less than 1000 characters')
    .trim(),
  proposedSolution: z
    .string()
    .min(10, 'Proposed solution must be at least 10 characters')
    .max(1000, 'Proposed solution must be less than 1000 characters')
    .trim(),
  impact: z
    .string()
    .min(5, 'Impact must be at least 5 characters')
    .max(500, 'Impact must be less than 500 characters')
    .trim(),
});

export const updateFeedbackSchema = createFeedbackSchema.partial();

// User validation schema
export const createUserSchema = z.object({
  farcasterId: z.string().min(1, 'Farcaster ID is required'),
  displayName: z
    .string()
    .min(1, 'Display name is required')
    .max(50, 'Display name must be less than 50 characters')
    .trim(),
  avatarUrl: z.string().url('Invalid avatar URL').optional().or(z.literal('')),
});

export const updateUserSchema = createUserSchema.partial();

// Vote validation schema
export const createVoteSchema = z.object({
  feedbackId: z.string().uuid('Invalid feedback ID'),
  userId: z.string().uuid('Invalid user ID'),
});

// Query parameter validation schemas
export const feedbackQuerySchema = z.object({
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(50).default(10),
  sortBy: z.enum(['created_at', 'upvotes', 'updated_at']).default('created_at'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
  search: z.string().optional(),
  userId: z.string().uuid().optional(),
});

export const userQuerySchema = z.object({
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(50).default(10),
  search: z.string().optional(),
});

// API response validation schemas
export const apiResponseSchema = z.object({
  success: z.boolean(),
  message: z.string().optional(),
  error: z.string().optional(),
});

export const feedbackResponseSchema = apiResponseSchema.extend({
  data: z.object({
    feedback_id: z.string().uuid(),
    user_id: z.string().uuid(),
    cast_hash: z.string().nullable(),
    title: z.string(),
    description: z.string(),
    proposed_solution: z.string(),
    impact: z.string(),
    upvotes: z.number(),
    created_at: z.string(),
    updated_at: z.string(),
    user: z.object({
      user_id: z.string().uuid(),
      farcaster_id: z.string(),
      display_name: z.string(),
      avatar_url: z.string().nullable(),
    }).optional(),
    has_user_voted: z.boolean().optional(),
  }).optional(),
});

export const feedbackListResponseSchema = apiResponseSchema.extend({
  data: z.array(feedbackResponseSchema.shape.data).optional(),
  pagination: z.object({
    page: z.number(),
    limit: z.number(),
    total: z.number(),
    totalPages: z.number(),
    hasNext: z.boolean(),
    hasPrev: z.boolean(),
  }).optional(),
});

export const userResponseSchema = apiResponseSchema.extend({
  data: z.object({
    user_id: z.string().uuid(),
    farcaster_id: z.string(),
    display_name: z.string(),
    avatar_url: z.string().nullable(),
    created_at: z.string(),
    updated_at: z.string(),
  }).optional(),
});

export const voteResponseSchema = apiResponseSchema.extend({
  data: z.object({
    vote_id: z.string().uuid(),
    feedback_id: z.string().uuid(),
    user_id: z.string().uuid(),
    created_at: z.string(),
  }).optional(),
});

// Type exports
export type CreateFeedbackInput = z.infer<typeof createFeedbackSchema>;
export type UpdateFeedbackInput = z.infer<typeof updateFeedbackSchema>;
export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
export type CreateVoteInput = z.infer<typeof createVoteSchema>;
export type FeedbackQueryInput = z.infer<typeof feedbackQuerySchema>;
export type UserQueryInput = z.infer<typeof userQuerySchema>;

// Validation helper functions
export function validateCreateFeedback(data: unknown): CreateFeedbackInput {
  return createFeedbackSchema.parse(data);
}

export function validateUpdateFeedback(data: unknown): UpdateFeedbackInput {
  return updateFeedbackSchema.parse(data);
}

export function validateCreateUser(data: unknown): CreateUserInput {
  return createUserSchema.parse(data);
}

export function validateUpdateUser(data: unknown): UpdateUserInput {
  return updateUserSchema.parse(data);
}

export function validateCreateVote(data: unknown): CreateVoteInput {
  return createVoteSchema.parse(data);
}

export function validateFeedbackQuery(data: unknown): FeedbackQueryInput {
  return feedbackQuerySchema.parse(data);
}

export function validateUserQuery(data: unknown): UserQueryInput {
  return userQuerySchema.parse(data);
}

// Error handling helper
export function getValidationErrorMessage(error: z.ZodError): string {
  const firstError = error.errors[0];
  if (firstError) {
    return `${firstError.path.join('.')}: ${firstError.message}`;
  }
  return 'Validation error occurred';
}
