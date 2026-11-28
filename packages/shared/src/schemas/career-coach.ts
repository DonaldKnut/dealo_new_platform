import { z } from 'zod';

export const mockInterviewStartSchema = z.object({
  role: z.string().trim().min(2).max(120),
  industry: z.string().trim().min(2).max(120).optional(),
  level: z.enum(['intern', 'graduate', 'mid', 'senior']).default('mid'),
  focus: z.string().trim().max(240).optional(),
});
export type MockInterviewStartInput = z.infer<typeof mockInterviewStartSchema>;

export const mockInterviewAnswerSchema = z.object({
  sessionId: z.string().trim().min(8).max(80),
  answer: z.string().trim().min(10).max(4000),
});
export type MockInterviewAnswerInput = z.infer<typeof mockInterviewAnswerSchema>;

export const offerNegotiateSchema = z.object({
  role: z.string().trim().min(2).max(120),
  company: z.string().trim().min(2).max(120).optional(),
  location: z.string().trim().max(120).optional(),
  currency: z.string().trim().min(3).max(8).default('NGN'),
  baseOffer: z.coerce.number().positive().max(1_000_000_000),
  period: z.enum(['month', 'year', 'day']).default('month'),
  benefits: z.string().trim().max(800).optional(),
  yourAsk: z.coerce.number().positive().max(1_000_000_000).optional(),
  leverage: z.string().trim().max(800).optional(),
  experienceYears: z.coerce.number().min(0).max(50).optional(),
});
export type OfferNegotiateInput = z.infer<typeof offerNegotiateSchema>;
