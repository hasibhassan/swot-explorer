"use client"

import { Sparkles } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

type EmptyStateProps = {
  onGenerate: () => void
  disabled?: boolean
}

export function EmptyState({ onGenerate, disabled }: EmptyStateProps) {
  return (
    <Card className="min-h-96 justify-center border-dashed bg-card/70">
      <CardContent className="mx-auto flex max-w-lg flex-col items-center gap-5 py-16 text-center">
        <div className="flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Sparkles aria-hidden="true" />
        </div>
        <div className="flex flex-col gap-2">
          <h2 className="text-xl font-semibold">
            Generate a strategic segment readout
          </h2>
          <p className="text-sm leading-6 text-muted-foreground">
            Choose a product, objective, and audience segment. The AI provider
            will return structured strategy cards across the required categories.
          </p>
        </div>
        <Button onClick={onGenerate} disabled={disabled}>
          <Sparkles data-icon="inline-start" />
          Generate insights
        </Button>
      </CardContent>
    </Card>
  )
}
