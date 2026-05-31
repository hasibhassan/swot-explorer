"use client"

import { GitCompareArrows, RefreshCw, Save, Sparkles } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import type { Run } from "@/lib/types"

type RunToolbarProps = {
  currentRun: Run | null
  selectedContext: string
  isGenerating: boolean
  isComparing: boolean
  canCompare: boolean
  onGenerate: () => void
  onRegenerate: () => void
  onSave: () => void
  onGenerateComparison: () => void
}

const providerLabels: Record<Run["provider"], string> = {
  mock: "Local demo",
  cloudflare: "Workers AI",
  openai: "OpenAI",
}

export function RunToolbar({
  currentRun,
  selectedContext,
  isGenerating,
  isComparing,
  canCompare,
  onGenerate,
  onRegenerate,
  onSave,
  onGenerateComparison,
}: RunToolbarProps) {
  return (
    <div className="flex flex-col gap-4 border-b bg-background/90 px-5 py-4 backdrop-blur md:px-8 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex min-w-0 flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2">
          {currentRun ? (
            <>
              <Badge variant="secondary">{providerLabels[currentRun.provider]}</Badge>
              <Badge variant="outline">Ready to save</Badge>
            </>
          ) : null}
        </div>
        <div>
          <h1 className="text-2xl font-semibold">
            Segment strategy workspace
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">{selectedContext}</p>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button onClick={currentRun ? onRegenerate : onGenerate} disabled={isGenerating}>
          {currentRun ? (
            <RefreshCw data-icon="inline-start" />
          ) : (
            <Sparkles data-icon="inline-start" />
          )}
          {isGenerating ? "Generating" : currentRun ? "Regenerate insights" : "Generate insights"}
        </Button>
        <Button
          variant="outline"
          onClick={onSave}
          disabled={!currentRun || isGenerating}
        >
          <Save data-icon="inline-start" />
          Save run
        </Button>
        <Button
          variant="secondary"
          onClick={onGenerateComparison}
          disabled={!canCompare || isComparing}
        >
          <GitCompareArrows data-icon="inline-start" />
          {isComparing ? "Comparing" : "Compare segments"}
        </Button>
      </div>
    </div>
  )
}
