"use client"

import { Check, Layers3 } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { objectives, products, segments } from "@/lib/constants"

type SelectionSidebarProps = {
  productId: string
  objectiveId: string
  segmentId: string
  compareSegmentIds: string[]
  onProductChange: (value: string) => void
  onObjectiveChange: (value: string) => void
  onSegmentChange: (value: string) => void
  onToggleCompareSegment: (segmentId: string) => void
}

export function SelectionSidebar({
  productId,
  objectiveId,
  segmentId,
  compareSegmentIds,
  onProductChange,
  onObjectiveChange,
  onSegmentChange,
  onToggleCompareSegment,
}: SelectionSidebarProps) {
  const selectedProduct = products.find((product) => product.id === productId)
  const selectedObjective = objectives.find((objective) => objective.id === objectiveId)
  const selectedSegment = segments.find((segment) => segment.id === segmentId)

  return (
    <aside className="flex h-full flex-col gap-4 border-r bg-sidebar p-4 text-sidebar-foreground lg:w-80">
      <div className="flex items-center gap-3 px-1">
        <div className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <Layers3 aria-hidden="true" />
        </div>
        <div>
          <p className="text-sm font-semibold">SWOT Explorer</p>
          <p className="text-xs text-muted-foreground">Segment strategy POC</p>
        </div>
      </div>

      <Card className="bg-background/70">
        <CardHeader>
          <CardTitle>Planning inputs</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <label className="text-xs font-medium uppercase text-muted-foreground">
              Product
            </label>
            <Select
              value={productId}
              onValueChange={(value) => {
                if (value) {
                  onProductChange(value)
                }
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue>{selectedProduct?.name}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {products.map((product) => (
                    <SelectItem key={product.id} value={product.id}>
                      {product.name}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
            <p className="text-xs leading-5 text-muted-foreground">
              {selectedProduct?.description}
            </p>
          </div>

          <Separator />

          <div className="flex flex-col gap-2">
            <label className="text-xs font-medium uppercase text-muted-foreground">
              Objective
            </label>
            <Select
              value={objectiveId}
              onValueChange={(value) => {
                if (value) {
                  onObjectiveChange(value)
                }
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue>{selectedObjective?.name}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {objectives.map((objective) => (
                    <SelectItem key={objective.id} value={objective.id}>
                      {objective.name}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
            <p className="text-xs leading-5 text-muted-foreground">
              {selectedObjective?.description}
            </p>
          </div>

          <Separator />

          <div className="flex flex-col gap-2">
            <label className="text-xs font-medium uppercase text-muted-foreground">
              Primary segment
            </label>
            <Select
              value={segmentId}
              onValueChange={(value) => {
                if (value) {
                  onSegmentChange(value)
                }
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue>{selectedSegment?.name}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {segments.map((segment) => (
                    <SelectItem key={segment.id} value={segment.id}>
                      {segment.name}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
            <p className="text-xs leading-5 text-muted-foreground">
              {selectedSegment?.description}
            </p>
          </div>
        </CardContent>
      </Card>

      <Card className="min-h-0 flex-1 bg-background/70">
        <CardHeader>
          <div className="flex items-center justify-between gap-3">
            <CardTitle>Compare segments</CardTitle>
            <Badge variant="secondary">{compareSegmentIds.length}</Badge>
          </div>
        </CardHeader>
        <CardContent className="min-h-0 flex-1">
          <ScrollArea className="h-full pr-2">
            <div className="flex flex-col gap-2">
              {segments.map((segment) => {
                const selected = compareSegmentIds.includes(segment.id)

                return (
                  <Button
                    key={segment.id}
                    type="button"
                    variant={selected ? "secondary" : "ghost"}
                    className="h-auto justify-start whitespace-normal py-2 text-left"
                    onClick={() => onToggleCompareSegment(segment.id)}
                  >
                    <Check
                      data-icon="inline-start"
                      className={selected ? "opacity-100" : "opacity-0"}
                    />
                    <span className="flex flex-col gap-1">
                      <span>{segment.name}</span>
                      <span className="text-xs font-normal leading-5 text-muted-foreground">
                        {segment.description}
                      </span>
                    </span>
                  </Button>
                )
              })}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>
    </aside>
  )
}
