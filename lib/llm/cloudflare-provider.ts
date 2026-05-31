import { promptCategories } from "@/lib/prompts"
import { insightResponseListSchema } from "@/lib/llm/schemas"
import type { GenerateInsightsContext, WorkersAiBinding } from "@/lib/llm"
import type {
  GenerateInsightsInput,
  GenerateInsightsResult,
  InsightResponse,
  PromptCategory,
} from "@/lib/types"

const defaultWorkersAiModel = "@cf/meta/llama-3.1-8b-instruct-fast"

const insightJsonSchema = {
  type: "object",
  required: [
    "summary",
    "bullets",
    "confidenceScore",
    "assumptions",
    "suggestedNextAction",
  ],
  properties: {
    summary: { type: "string" },
    bullets: {
      type: "array",
      minItems: 3,
      maxItems: 5,
      items: {
        type: "object",
        required: ["title", "explanation", "strategicImplication"],
        properties: {
          title: { type: "string" },
          explanation: { type: "string" },
          strategicImplication: { type: "string" },
        },
      },
    },
    confidenceScore: {
      type: "integer",
      minimum: 1,
      maximum: 5,
    },
    assumptions: {
      type: "array",
      minItems: 1,
      items: { type: "string" },
    },
    suggestedNextAction: { type: "string" },
  },
} as const

function readWorkersAiResponse(response: unknown) {
  if (
    response &&
    typeof response === "object" &&
    "result" in response &&
    response.result &&
    typeof response.result === "object" &&
    "response" in response.result
  ) {
    return (response.result as { response: unknown }).response
  }

  if (!response || typeof response !== "object" || !("response" in response)) {
    return response
  }

  return (response as { response: unknown }).response
}

function parseWorkersAiJson(response: unknown) {
  const payload = readWorkersAiResponse(response)

  if (typeof payload === "string") {
    return JSON.parse(payload) as unknown
  }

  return payload
}

function getCategory(categoryId: PromptCategory) {
  const category = promptCategories.find((item) => item.id === categoryId)

  if (!category) {
    throw new Error(`Unknown prompt category: ${categoryId}`)
  }

  return category
}

function buildPrompt(input: GenerateInsightsInput, categoryId: PromptCategory) {
  const category = getCategory(categoryId)
  const prompt = category.prompt.replace("[segment]", input.segment.name)

  return `Create one structured marketing strategy insight.

Product:
${input.product.name} — ${input.product.description}

Business objective:
${input.objective.name} — ${input.objective.description}

Segment:
${input.segment.name} — ${input.segment.description}

Prompt category:
${category.label}

Prompt:
${prompt}

Return concise, decision-ready content for an internal strategy team. Include 3 to 5 bullets, each with a title, explanation, and strategic implication. Confidence score must be an integer from 1 to 5.

Return only valid JSON with this exact shape:
{
  "summary": "string",
  "bullets": [
    {
      "title": "string",
      "explanation": "string",
      "strategicImplication": "string"
    }
  ],
  "confidenceScore": 1,
  "assumptions": ["string"],
  "suggestedNextAction": "string"
}`
}

async function runWorkersAi(
  ai: WorkersAiBinding,
  model: string,
  prompt: string,
  useJsonSchema: boolean
) {
  return ai.run(model, {
    messages: [
      {
        role: "system",
        content:
          "You are a senior strategic marketing analyst. Return only valid JSON.",
      },
      {
        role: "user",
        content: prompt,
      },
    ],
    max_tokens: 1100,
    temperature: 0.35,
    response_format: useJsonSchema
      ? {
          type: "json_schema",
          json_schema: insightJsonSchema,
        }
      : { type: "json_object" },
  })
}

async function generateCategoryInsight(
  input: GenerateInsightsInput,
  categoryId: PromptCategory,
  ai: WorkersAiBinding
): Promise<InsightResponse> {
  const category = getCategory(categoryId)
  const model = process.env.WORKERS_AI_MODEL ?? defaultWorkersAiModel
  const prompt = buildPrompt(input, categoryId)
  let response: unknown

  try {
    response = await runWorkersAi(ai, model, prompt, true)
  } catch {
    response = await runWorkersAi(ai, model, prompt, false)
  }

  const parsed = parseWorkersAiJson(response) as Omit<
    InsightResponse,
    "category" | "prompt"
  >

  return {
    ...parsed,
    category: category.id,
    prompt: category.prompt.replace("[segment]", input.segment.name),
  }
}

export async function generateCloudflareInsights(
  input: GenerateInsightsInput,
  context: GenerateInsightsContext
): Promise<GenerateInsightsResult> {
  const ai = context.ai

  if (!ai) {
    throw new Error(
      "Workers AI binding is unavailable. Use Cloudflare preview/deploy with the AI binding, or set LLM_PROVIDER=mock for local Next.js development."
    )
  }

  const categoryIds = input.categories ?? promptCategories.map((category) => category.id)
  const insights = await Promise.all(
    categoryIds.map((categoryId) =>
      generateCategoryInsight(input, categoryId, ai)
    )
  )

  return {
    provider: "cloudflare",
    insights: insightResponseListSchema.parse(insights),
  }
}
