"use client"

import { Save } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { CategoryIcon } from "@/components/workspace/category-icon"
import { promptCategories } from "@/lib/prompts"
import { objectives, products, segments } from "@/lib/constants"
import type { Run } from "@/lib/types"

type ComparisonTableProps = {
  runs: Run[]
  onSaveComparison: () => void
}

export function ComparisonTable({ runs, onSaveComparison }: ComparisonTableProps) {
  if (runs.length < 2) {
    return (
      <Card className="border-dashed bg-card/70">
        <CardHeader>
          <CardTitle>Comparison mode</CardTitle>
          <CardDescription>
            Generate a comparison for at least two selected segments to see a
            side-by-side strategic table.
          </CardDescription>
        </CardHeader>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
          <div>
            <CardTitle>Segment comparison</CardTitle>
            <CardDescription>
              Side-by-side view of strategic implications, confidence, and next
              actions.
            </CardDescription>
          </div>
          <Button variant="outline" onClick={onSaveComparison}>
            <Save data-icon="inline-start" />
            Save comparison
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto rounded-lg border">
          <Table className="min-w-[920px] table-fixed">
            <TableHeader>
              <TableRow className="bg-muted/30">
                <TableHead className="sticky left-0 z-10 w-44 whitespace-normal bg-muted/95 backdrop-blur">
                  Category
                </TableHead>
                {runs.map((run) => {
                  const segment = segments.find((item) => item.id === run.segmentId)
                  const product = products.find((item) => item.id === run.productId)
                  const objective = objectives.find((item) => item.id === run.objectiveId)

                  return (
                    <TableHead
                      key={run.id}
                      className="w-80 whitespace-normal align-top"
                    >
                      <div className="flex flex-col gap-1">
                        <span>{segment?.name}</span>
                        <span className="text-xs font-normal text-muted-foreground">
                          {product?.name} / {objective?.name}
                        </span>
                      </div>
                    </TableHead>
                  )
                })}
              </TableRow>
            </TableHeader>
            <TableBody>
              {promptCategories.map((category) => (
                <TableRow key={category.id}>
                  <TableCell className="sticky left-0 z-10 whitespace-normal bg-card align-top font-medium shadow-[1px_0_0_var(--border)]">
                    <div className="flex items-center gap-2">
                      <span className="text-primary">
                        <CategoryIcon category={category.id} />
                      </span>
                      <span>{category.shortLabel}</span>
                    </div>
                  </TableCell>
                  {runs.map((run) => {
                    const insight = run.insights.find(
                      (item) => item.category === category.id
                    )

                    return (
                      <TableCell
                        key={`${run.id}-${category.id}`}
                        className="whitespace-normal align-top"
                      >
                        {insight ? (
                          <div className="flex flex-col gap-2">
                            <div className="flex items-center gap-2">
                              <Badge variant="secondary">
                                {insight.confidenceScore}/5
                              </Badge>
                              <span className="text-xs text-muted-foreground">
                                Confidence
                              </span>
                            </div>
                            <p className="text-sm leading-6 text-foreground/90">
                              {insight.summary}
                            </p>
                            <p className="border-t pt-2 text-xs leading-5 text-muted-foreground">
                              Next: {insight.suggestedNextAction}
                            </p>
                          </div>
                        ) : (
                          <span className="text-sm text-muted-foreground">No data</span>
                        )}
                      </TableCell>
                    )
                  })}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  )
}
