import { promptCategories, getPromptForCategory } from "@/lib/prompts"
import type {
  GenerateInsightsInput,
  GenerateInsightsResult,
  InsightResponse,
  PromptCategory,
} from "@/lib/types"
import { insightResponseListSchema } from "@/lib/llm/schemas"

const categoryCopy: Record<
  PromptCategory,
  {
    summary: string
    bullets: string[]
    nextAction: string
  }
> = {
  "marketing-okrs": {
    summary: "Focus the plan on measurable movement through the funnel, not generic campaign activity.",
    bullets: ["Segment-qualified reach", "Proof-led consideration", "Conversion-ready activation"],
    nextAction: "Define a 90-day target dashboard with one awareness, one consideration, and one conversion metric.",
  },
  strengths: {
    summary: "The strongest arguments are the ones that map directly to the segment's daily pressures.",
    bullets: ["Immediate relevance", "Credible proof", "Low-friction adoption"],
    nextAction: "Rank product strengths by segment urgency and remove claims that cannot be proven quickly.",
  },
  weaknesses: {
    summary: "Resistance is most likely when the product asks for behavior change before trust is established.",
    bullets: ["Switching anxiety", "Value uncertainty", "Support expectations"],
    nextAction: "Write objection-handling copy for the top three adoption concerns.",
  },
  opportunities: {
    summary: "The segment can unlock growth if the brand turns functional benefits into a clear strategic reason to act.",
    bullets: ["Sharper category entry point", "Community-visible proof", "Usage expansion"],
    nextAction: "Prototype one segment-specific offer and one message test for the highest-intent use case.",
  },
  threats: {
    summary: "The main threat is not awareness alone; it is losing trust during evaluation or early usage.",
    bullets: ["Competitive substitutes", "Expectation mismatch", "Slow habit formation"],
    nextAction: "Add risk indicators to the first 30 days after acquisition.",
  },
  "market-positioning": {
    summary: "Position the product around a segment-specific job to be done and back it with concrete proof.",
    bullets: ["Outcome-first promise", "Reason-to-believe stack", "Distinctive language"],
    nextAction: "Draft three positioning territories and test them against segment objections.",
  },
  "buyer-persona": {
    summary: "A useful persona should clarify triggers, barriers, proof needs, and activation moments.",
    bullets: ["Decision trigger", "Evaluation behavior", "Adoption condition"],
    nextAction: "Convert the persona into a journey map with three message moments.",
  },
  "investment-opportunities": {
    summary: "Strategic value depends on growth headroom, repeatability, and whether the segment improves the brand's future options.",
    bullets: ["Expandable demand", "Learning value", "Defensible wedge"],
    nextAction: "Score the segment on market size, acquisition efficiency, retention potential, and brand leverage.",
  },
  "channels-distribution": {
    summary: "Channel strategy should match where the segment already seeks proof, not where the brand prefers to publish.",
    bullets: ["Trusted discovery points", "Activation partnerships", "Retention loops"],
    nextAction: "Build a two-channel test plan with one paid lever and one trust-based distribution lever.",
  },
}

const segmentTone: Record<string, string> = {
  "gen-z-creators": "identity, social proof, creator economics, and speed",
  "urban-climate-advocates": "impact credibility, public accountability, and everyday practicality",
  "cost-sensitive-smb-owners": "cash flow, simplicity, measurable ROI, and low switching cost",
  "retired-diyers": "confidence, usefulness, accessibility, and dependable support",
  "enterprise-it-leaders": "risk reduction, governance, integration, and operational reliability",
}

function confidenceFor(category: PromptCategory, segmentId: string) {
  const base = category.length + segmentId.length
  return ((base % 2) + 4) as 4 | 5
}

function buildInsight(
  category: PromptCategory,
  input: GenerateInsightsInput
): InsightResponse {
  const copy = categoryCopy[category]
  const tone = segmentTone[input.segment.id] ?? "practical value, credibility, and ease of adoption"
  const context = `${input.product.name} for ${input.segment.name}`

  return {
    category,
    prompt: getPromptForCategory(category, input.segment.name),
    summary: `${copy.summary} For ${context}, tie ${input.objective.name.toLowerCase()} to ${tone}.`,
    bullets: copy.bullets.map((title, index) => ({
      title,
      explanation: `${input.segment.name} will respond when ${input.product.name} makes ${title.toLowerCase()} concrete through messaging, proof, and a simple next step.`,
      strategicImplication:
        index === 0
          ? `Lead with a segment-specific promise instead of broad category education.`
          : index === 1
            ? `Use evidence that reduces perceived risk before asking for commitment.`
            : `Design the campaign path around one behavior the segment can take this week.`,
    })),
    confidenceScore: confidenceFor(category, input.segment.id),
    assumptions: [
      `${input.product.name} has enough proof points to support segment-specific messaging.`,
      `${input.segment.name} can be reached through identifiable channels and communities.`,
      `${input.objective.name} is the primary business goal for this planning cycle.`,
    ],
    suggestedNextAction: copy.nextAction,
  }
}

export async function generateMockInsights(
  input: GenerateInsightsInput
): Promise<GenerateInsightsResult> {
  const categories = input.categories ?? promptCategories.map((category) => category.id)
  const insights = categories.map((category) => buildInsight(category, input))

  return {
    provider: "mock",
    insights: insightResponseListSchema.parse(insights),
  }
}
