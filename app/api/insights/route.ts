import { NextResponse } from "next/server"
import { z } from "zod"

import { products, objectives, segments } from "@/lib/constants"
import { generateInsights } from "@/lib/llm"
import { promptCategorySchema } from "@/lib/llm/schemas"
import type { Run } from "@/lib/types"

const requestSchema = z.object({
  productId: z.string(),
  objectiveId: z.string(),
  segmentId: z.string(),
  categories: z.array(promptCategorySchema).optional(),
})

export async function POST(request: Request) {
  try {
    const payload = requestSchema.parse(await request.json())
    const product = products.find((item) => item.id === payload.productId)
    const objective = objectives.find((item) => item.id === payload.objectiveId)
    const segment = segments.find((item) => item.id === payload.segmentId)

    if (!product || !objective || !segment) {
      return NextResponse.json(
        { error: "Unknown product, objective, or segment." },
        { status: 400 }
      )
    }

    const cloudflareContext =
      process.env.LLM_PROVIDER === "cloudflare"
        ? await (await import("@opennextjs/cloudflare")).getCloudflareContext({
            async: true,
          })
        : undefined
    const ai = (cloudflareContext?.env as CloudflareEnv | undefined)?.AI

    const result = await generateInsights({
      product,
      objective,
      segment,
      categories: payload.categories,
    }, { ai })

    const run: Run = {
      id: crypto.randomUUID(),
      productId: product.id,
      objectiveId: objective.id,
      segmentId: segment.id,
      createdAt: new Date().toISOString(),
      provider: result.provider,
      insights: result.insights,
    }

    return NextResponse.json({ run })
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to generate insights."

    return NextResponse.json({ error: message }, { status: 500 })
  }
}
