"use client"

import { Archive, CalendarClock, Eye, Layers3 } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { objectives, products, segments } from "@/lib/constants"
import type { Run } from "@/lib/types"

type SavedRunsPanelProps = {
  runs: Run[]
  onOpenRun: (run: Run) => void
}

const providerLabels: Record<Run["provider"], string> = {
  mock: "Local demo",
  cloudflare: "Workers AI",
  openai: "OpenAI",
}

function formatSavedAt(value: string) {
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value))
}

export function SavedRunsPanel({ runs, onOpenRun }: SavedRunsPanelProps) {
  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
          <div>
            <CardTitle>Saved runs</CardTitle>
            <CardDescription>
              Strategy outputs saved in this browser for review and comparison.
            </CardDescription>
          </div>
          <Badge variant="outline" className="w-fit">
            {runs.length} saved
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        {runs.length ? (
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {runs.slice(0, 6).map((run) => {
              const product = products.find((item) => item.id === run.productId)
              const objective = objectives.find((item) => item.id === run.objectiveId)
              const segment = segments.find((item) => item.id === run.segmentId)

              return (
                <div
                  key={run.id}
                  className="flex min-h-48 flex-col justify-between rounded-lg border bg-muted/20 p-4"
                >
                  <div className="flex flex-col gap-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">
                          {segment?.name ?? "Unknown segment"}
                        </p>
                        <p className="mt-1 line-clamp-2 text-xs leading-5 text-muted-foreground">
                          {product?.name ?? "Unknown product"} /{" "}
                          {objective?.name ?? "Unknown objective"}
                        </p>
                      </div>
                      <Badge variant="secondary" className="shrink-0">
                        {providerLabels[run.provider]}
                      </Badge>
                    </div>

                    <div className="grid gap-2 text-xs text-muted-foreground">
                      <div className="flex items-center gap-2">
                        <CalendarClock className="size-3.5" aria-hidden="true" />
                        <span>{formatSavedAt(run.createdAt)}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Layers3 className="size-3.5" aria-hidden="true" />
                        <span>{run.insights.length} insight categories</span>
                      </div>
                    </div>
                  </div>

                  <Button
                    variant="outline"
                    className="mt-4 w-full justify-center"
                    onClick={() => onOpenRun(run)}
                  >
                    <Eye data-icon="inline-start" />
                    View run
                  </Button>
                </div>
              )
            })}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-lg border border-dashed bg-muted/20 px-6 py-8 text-center">
            <Archive className="mb-3 size-5 text-muted-foreground" aria-hidden="true" />
            <p className="text-sm font-medium">No saved runs yet</p>
            <p className="mt-1 max-w-md text-sm leading-6 text-muted-foreground">
              Generate insights, then save the run to keep a browser-local copy
              for later review.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
