"use client"

import { useMemo, useState } from "react"
import { AlertCircle, Menu } from "lucide-react"
import { toast } from "sonner"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ComparisonTable } from "@/components/workspace/comparison-table"
import { EmptyState } from "@/components/workspace/empty-state"
import { InsightCard } from "@/components/workspace/insight-card"
import { LoadingState } from "@/components/workspace/loading-state"
import { RunToolbar } from "@/components/workspace/run-toolbar"
import { SavedRunsPanel } from "@/components/workspace/saved-runs-panel"
import { SelectionSidebar } from "@/components/workspace/selection-sidebar"
import { objectives, products, segments } from "@/lib/constants"
import { promptCategories } from "@/lib/prompts"
import { localStorageProvider } from "@/lib/storage/local-provider"
import type { PromptCategory, Run, SavedComparison } from "@/lib/types"

type GenerateResponse = {
  run?: Run
  error?: string
}

async function requestRun(
  productId: string,
  objectiveId: string,
  segmentId: string
) {
  const response = await fetch("/api/insights", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ productId, objectiveId, segmentId }),
  })
  const data = (await response.json()) as GenerateResponse

  if (!response.ok || !data.run) {
    throw new Error(data.error ?? "Unable to generate insights.")
  }

  return data.run
}

function uniqueRuns(runs: Run[]) {
  const seen = new Set<string>()
  return runs.filter((run) => {
    if (seen.has(run.id)) {
      return false
    }

    seen.add(run.id)
    return true
  })
}

function uniqueRunsBySegment(runs: Run[]) {
  const seen = new Set<string>()
  return runs.filter((run) => {
    if (seen.has(run.segmentId)) {
      return false
    }

    seen.add(run.segmentId)
    return true
  })
}

export function AppShell() {
  const [productId, setProductId] = useState(products[0].id)
  const [objectiveId, setObjectiveId] = useState(objectives[0].id)
  const [segmentId, setSegmentId] = useState(segments[0].id)
  const [compareSegmentIds, setCompareSegmentIds] = useState([
    segments[0].id,
    segments[1].id,
  ])
  const [activeCategory, setActiveCategory] = useState<PromptCategory>(
    promptCategories[0].id
  )
  const [currentRun, setCurrentRun] = useState<Run | null>(null)
  const [comparisonRuns, setComparisonRuns] = useState<Run[]>([])
  const [savedRuns, setSavedRuns] = useState<Run[]>(() =>
    localStorageProvider.listRuns()
  )
  const [savedComparisons, setSavedComparisons] = useState<SavedComparison[]>(
    () => localStorageProvider.listComparisons()
  )
  const [isGenerating, setIsGenerating] = useState(false)
  const [isComparing, setIsComparing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const selectedProduct = products.find((product) => product.id === productId)
  const selectedObjective = objectives.find((objective) => objective.id === objectiveId)
  const selectedSegment = segments.find((segment) => segment.id === segmentId)
  const activeInsight = currentRun?.insights.find(
    (insight) => insight.category === activeCategory
  )
  const selectedContext = `${selectedProduct?.name} / ${selectedObjective?.name} / ${selectedSegment?.name}`

  const comparisonDisplayRuns = useMemo(() => {
    const relevantSavedRuns = savedRuns.filter(
      (run) => run.productId === productId && run.objectiveId === objectiveId
    )

    return uniqueRunsBySegment(uniqueRuns([...comparisonRuns, ...relevantSavedRuns])).slice(0, 5)
  }, [comparisonRuns, objectiveId, productId, savedRuns])

  function toggleCompareSegment(nextSegmentId: string) {
    setCompareSegmentIds((current) => {
      if (current.includes(nextSegmentId)) {
        const next = current.filter((id) => id !== nextSegmentId)
        return next.length ? next : current
      }

      return [...current, nextSegmentId].slice(0, 5)
    })
  }

  async function handleGenerate() {
    setError(null)
    setIsGenerating(true)

    try {
      const run = await requestRun(productId, objectiveId, segmentId)
      setCurrentRun(run)
      setComparisonRuns((current) => uniqueRuns([run, ...current]).slice(0, 5))
      toast.success("Insights generated")
    } catch (caught) {
      const message =
        caught instanceof Error ? caught.message : "Unable to generate insights."
      setError(message)
      toast.error(message)
    } finally {
      setIsGenerating(false)
    }
  }

  async function handleGenerateComparison() {
    if (compareSegmentIds.length < 2) {
      toast.warning("Select at least two segments to compare.")
      return
    }

    setError(null)
    setIsComparing(true)

    try {
      const runs = await Promise.all(
        compareSegmentIds.map((id) => requestRun(productId, objectiveId, id))
      )
      setComparisonRuns(runs)
      setCurrentRun(runs.find((run) => run.segmentId === segmentId) ?? runs[0])
      toast.success("Comparison generated")
    } catch (caught) {
      const message =
        caught instanceof Error ? caught.message : "Unable to generate comparison."
      setError(message)
      toast.error(message)
    } finally {
      setIsComparing(false)
    }
  }

  function handleSaveRun() {
    if (!currentRun) {
      return
    }

    setSavedRuns(localStorageProvider.saveRun(currentRun))
    toast.success("Run saved locally")
  }

  function handleOpenSavedRun(run: Run) {
    setProductId(run.productId)
    setObjectiveId(run.objectiveId)
    setSegmentId(run.segmentId)
    setCurrentRun(run)
    setComparisonRuns((current) => uniqueRuns([run, ...current]).slice(0, 5))
    setActiveCategory(promptCategories[0].id)
    toast.success("Saved run opened")
  }

  function handleSaveComparison() {
    const runs = comparisonDisplayRuns.slice(0, 5)

    if (runs.length < 2) {
      return
    }

    const comparison: SavedComparison = {
      id: crypto.randomUUID(),
      name: `${selectedProduct?.name} segment comparison`,
      runIds: runs.map((run) => run.id),
      createdAt: new Date().toISOString(),
    }
    setSavedComparisons(localStorageProvider.saveComparison(comparison))
    toast.success("Comparison saved locally")
  }

  const sidebar = (
    <SelectionSidebar
      productId={productId}
      objectiveId={objectiveId}
      segmentId={segmentId}
      compareSegmentIds={compareSegmentIds}
      onProductChange={(value) => {
        setProductId(value)
        setCurrentRun(null)
        setComparisonRuns([])
      }}
      onObjectiveChange={(value) => {
        setObjectiveId(value)
        setCurrentRun(null)
        setComparisonRuns([])
      }}
      onSegmentChange={(value) => {
        setSegmentId(value)
        if (!compareSegmentIds.includes(value)) {
          setCompareSegmentIds((current) => [value, ...current].slice(0, 5))
        }
      }}
      onToggleCompareSegment={toggleCompareSegment}
    />
  )

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="flex min-h-screen">
        <div className="hidden lg:block">{sidebar}</div>

        <main className="flex min-w-0 flex-1 flex-col">
          <div className="flex items-center gap-3 border-b bg-background px-4 py-3 lg:hidden">
            <Sheet>
              <SheetTrigger render={<Button variant="outline" size="icon" />}>
                <Menu aria-hidden="true" />
                <span className="sr-only">Open planning inputs</span>
              </SheetTrigger>
              <SheetContent side="left" className="w-[90vw] max-w-sm p-0">
                <SheetTitle className="sr-only">Planning inputs</SheetTitle>
                {sidebar}
              </SheetContent>
            </Sheet>
            <div className="min-w-0">
              <p className="text-sm font-semibold">SWOT Explorer</p>
              <p className="truncate text-xs text-muted-foreground">
                {selectedContext}
              </p>
            </div>
          </div>

          <RunToolbar
            currentRun={currentRun}
            selectedContext={selectedContext}
            isGenerating={isGenerating}
            isComparing={isComparing}
            canCompare={compareSegmentIds.length > 1}
            onGenerate={handleGenerate}
            onRegenerate={handleGenerate}
            onSave={handleSaveRun}
            onGenerateComparison={handleGenerateComparison}
          />

          <ScrollArea className="min-h-0 flex-1">
            <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-5 py-6 md:px-8">
              {error ? (
                <Alert variant="destructive">
                  <AlertCircle aria-hidden="true" />
                  <AlertTitle>Generation failed</AlertTitle>
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              ) : null}

              <Tabs
                value={activeCategory}
                onValueChange={(value) => setActiveCategory(value as PromptCategory)}
                className="gap-4"
              >
                <div className="overflow-x-auto pb-1">
                  <TabsList variant="line" className="min-w-max justify-start">
                    {promptCategories.map((category) => (
                      <TabsTrigger key={category.id} value={category.id}>
                        {category.shortLabel}
                      </TabsTrigger>
                    ))}
                  </TabsList>
                </div>

                {promptCategories.map((category) => (
                  <TabsContent key={category.id} value={category.id}>
                    {isGenerating ? (
                      <LoadingState />
                    ) : activeInsight && activeInsight.category === category.id ? (
                      <InsightCard insight={activeInsight} />
                    ) : (
                      <EmptyState
                        onGenerate={handleGenerate}
                        disabled={isGenerating || isComparing}
                      />
                    )}
                  </TabsContent>
                ))}
              </Tabs>

              <Separator />

              <section className="flex flex-col gap-3">
                <div className="flex flex-col gap-1">
                  <h2 className="text-lg font-semibold">Decision comparison</h2>
                  <p className="text-sm text-muted-foreground">
                    Compare generated runs for the selected product and objective.
                    {savedComparisons.length
                      ? ` ${savedComparisons.length} comparison${savedComparisons.length === 1 ? "" : "s"} saved locally.`
                      : ""}
                  </p>
                </div>
                {isComparing ? (
                  <LoadingState />
                ) : (
                  <ComparisonTable
                    runs={comparisonDisplayRuns}
                    onSaveComparison={handleSaveComparison}
                  />
                )}
              </section>

              <SavedRunsPanel runs={savedRuns} onOpenRun={handleOpenSavedRun} />
            </div>
          </ScrollArea>
        </main>
      </div>
    </div>
  )
}
