"use client"

import { ArrowUpRight, ListChecks } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { CategoryIcon } from "@/components/workspace/category-icon"
import { promptCategories } from "@/lib/prompts"
import type { InsightResponse } from "@/lib/types"

type InsightCardProps = {
  insight: InsightResponse
}

export function InsightCard({ insight }: InsightCardProps) {
  const meta = promptCategories.find((category) => category.id === insight.category)

  return (
    <Card className="bg-card shadow-sm">
      <CardHeader>
        <div className="flex items-center gap-2 text-primary">
          <CategoryIcon category={insight.category} />
          <CardTitle>{meta?.label ?? insight.category}</CardTitle>
        </div>
        <CardDescription>{insight.summary}</CardDescription>
        <CardAction>
          <Badge variant="secondary">Confidence {insight.confidenceScore}/5</Badge>
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        <div className="rounded-lg border bg-muted/30 p-3 text-sm text-muted-foreground">
          {insight.prompt}
        </div>
        <div className="grid gap-3 lg:grid-cols-2 min-[1350px]:grid-cols-3">
          {insight.bullets.map((bullet) => (
            <div
              key={bullet.title}
              className="flex min-h-44 flex-col gap-3 rounded-lg border bg-background p-4 shadow-xs"
            >
              <div className="flex items-start gap-2">
                <ListChecks className="mt-0.5 text-primary" aria-hidden="true" />
                <h3 className="font-medium leading-snug">{bullet.title}</h3>
              </div>
              <p className="text-sm leading-6 text-muted-foreground">
                {bullet.explanation}
              </p>
              <Separator className="mt-auto" />
              <p className="text-sm leading-6">
                <span className="font-medium">Implication:</span>{" "}
                {bullet.strategicImplication}
              </p>
            </div>
          ))}
        </div>
        <div className="grid gap-4 lg:grid-cols-[1fr_1fr]">
          <div className="rounded-lg border bg-background p-4">
            <h3 className="text-sm font-medium">Assumptions</h3>
            <ul className="mt-3 flex flex-col gap-2 text-sm leading-6 text-muted-foreground">
              {insight.assumptions.map((assumption) => (
                <li key={assumption}>{assumption}</li>
              ))}
            </ul>
          </div>
          <div className="rounded-lg border bg-primary/5 p-4">
            <div className="flex items-center gap-2 text-primary">
              <ArrowUpRight aria-hidden="true" />
              <h3 className="text-sm font-medium text-foreground">
                Suggested next action
              </h3>
            </div>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              {insight.suggestedNextAction}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
