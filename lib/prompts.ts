import type { PromptCategory } from "@/lib/types"

export type PromptCategoryMeta = {
  id: PromptCategory
  label: string
  shortLabel: string
  prompt: string
  description: string
}

export const promptCategories: PromptCategoryMeta[] = [
  {
    id: "marketing-okrs",
    label: "Marketing OKRs",
    shortLabel: "OKRs",
    prompt: "What are 3 measurable marketing OKRs to grow usage in the [segment]?",
    description: "Measurable outcomes for growing usage.",
  },
  {
    id: "strengths",
    label: "Strengths",
    shortLabel: "Strengths",
    prompt: "What product strengths matter most to a [segment]?",
    description: "Advantages that matter most to the segment.",
  },
  {
    id: "weaknesses",
    label: "Weaknesses",
    shortLabel: "Weaknesses",
    prompt: "What would the [segment] be concerned about or dislike?",
    description: "Likely barriers, objections, and concerns.",
  },
  {
    id: "opportunities",
    label: "Opportunities",
    shortLabel: "Opportunities",
    prompt: "What product or brand opportunities can we unlock by targeting the [segment]?",
    description: "Growth openings and brand plays.",
  },
  {
    id: "threats",
    label: "Threats",
    shortLabel: "Threats",
    prompt: "What risks might prevent the [segment] from adopting or staying loyal?",
    description: "Adoption and loyalty risks.",
  },
  {
    id: "market-positioning",
    label: "Market Positioning",
    shortLabel: "Positioning",
    prompt: "How should we position the product to resonate with the [segment]?",
    description: "Narrative, promise, and proof points.",
  },
  {
    id: "buyer-persona",
    label: "Buyer Persona",
    shortLabel: "Persona",
    prompt: "Write a sample persona for a typical [segment] customer.",
    description: "Representative customer profile.",
  },
  {
    id: "investment-opportunities",
    label: "Investment Opportunities",
    shortLabel: "Investment",
    prompt: "Why is this segment strategically valuable from a growth/investment perspective?",
    description: "Why the segment deserves focus.",
  },
  {
    id: "channels-distribution",
    label: "Channels & Distribution",
    shortLabel: "Channels",
    prompt: "How should we reach and activate the [segment]?",
    description: "Reach, activation, and distribution strategy.",
  },
]

export function getPromptForCategory(category: PromptCategory, segmentName: string) {
  const meta = promptCategories.find((item) => item.id === category)

  if (!meta) {
    throw new Error(`Unknown prompt category: ${category}`)
  }

  return meta.prompt.replace("[segment]", segmentName)
}
