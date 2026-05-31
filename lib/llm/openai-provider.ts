import type { GenerateInsightsInput, GenerateInsightsResult } from "@/lib/types"

export async function generateOpenAIInsights(
  _input: GenerateInsightsInput
): Promise<GenerateInsightsResult> {
  void _input
  throw new Error(
    "OpenAI provider is not configured yet. Use LLM_PROVIDER=mock for the POC, then add an API key and structured-output adapter."
  )
}
