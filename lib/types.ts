export type Product = {
  id: string
  name: string
  description: string
}

export type BusinessObjective = {
  id: string
  name: string
  description: string
}

export type Segment = {
  id: string
  name: string
  description: string
}

export type PromptCategory =
  | "marketing-okrs"
  | "strengths"
  | "weaknesses"
  | "opportunities"
  | "threats"
  | "market-positioning"
  | "buyer-persona"
  | "investment-opportunities"
  | "channels-distribution"

export type InsightBullet = {
  title: string
  explanation: string
  strategicImplication: string
}

export type InsightResponse = {
  category: PromptCategory
  prompt: string
  summary: string
  bullets: InsightBullet[]
  confidenceScore: 1 | 2 | 3 | 4 | 5
  assumptions: string[]
  suggestedNextAction: string
}

export type LlmProvider = "mock" | "cloudflare" | "openai"

export type Run = {
  id: string
  productId: string
  objectiveId: string
  segmentId: string
  createdAt: string
  provider: LlmProvider
  insights: InsightResponse[]
}

export type SavedComparison = {
  id: string
  name: string
  runIds: string[]
  createdAt: string
}

export type GenerateInsightsInput = {
  product: Product
  objective: BusinessObjective
  segment: Segment
  categories?: PromptCategory[]
}

export type GenerateInsightsResult = {
  provider: LlmProvider
  insights: InsightResponse[]
}
