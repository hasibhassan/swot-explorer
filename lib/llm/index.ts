import { generateCloudflareInsights } from "@/lib/llm/cloudflare-provider"
import { generateMockInsights } from "@/lib/llm/mock-provider"
import { generateOpenAIInsights } from "@/lib/llm/openai-provider"
import type { GenerateInsightsInput, GenerateInsightsResult, LlmProvider } from "@/lib/types"

export type WorkersAiBinding = {
  run: (model: string, input: unknown) => Promise<unknown>
}

export type GenerateInsightsContext = {
  ai?: WorkersAiBinding
}

function getProvider(): LlmProvider {
  const value = process.env.LLM_PROVIDER as string | undefined

  if (value === "cloudflare" || value === "openai" || value === "mock") {
    return value
  }

  return "mock"
}

export async function generateInsights(
  input: GenerateInsightsInput,
  context: GenerateInsightsContext = {}
): Promise<GenerateInsightsResult> {
  const provider = getProvider()

  if (provider === "cloudflare") {
    return generateCloudflareInsights(input, context)
  }

  if (provider === "openai") {
    return generateOpenAIInsights(input)
  }

  return generateMockInsights(input)
}
