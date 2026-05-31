import { z } from "zod"

export const promptCategorySchema = z.enum([
  "marketing-okrs",
  "strengths",
  "weaknesses",
  "opportunities",
  "threats",
  "market-positioning",
  "buyer-persona",
  "investment-opportunities",
  "channels-distribution",
])

export const insightBulletSchema = z.object({
  title: z.string().min(1),
  explanation: z.string().min(1),
  strategicImplication: z.string().min(1),
})

export const insightResponseSchema = z.object({
  category: promptCategorySchema,
  prompt: z.string().min(1),
  summary: z.string().min(1),
  bullets: z.array(insightBulletSchema).min(3).max(5),
  confidenceScore: z.union([
    z.literal(1),
    z.literal(2),
    z.literal(3),
    z.literal(4),
    z.literal(5),
  ]),
  assumptions: z.array(z.string().min(1)).min(1),
  suggestedNextAction: z.string().min(1),
})

export const insightResponseListSchema = z.array(insightResponseSchema).min(1)
