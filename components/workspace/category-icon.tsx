"use client"

import {
  AlertTriangle,
  CheckCircle,
  Lightbulb,
  Megaphone,
  Shield,
  Sparkles,
  Target,
  TrendingUp,
  UserRound,
} from "lucide-react"

import type { PromptCategory } from "@/lib/types"

type CategoryIconProps = {
  category: PromptCategory
}

export function CategoryIcon({ category }: CategoryIconProps) {
  const Icon =
    category === "marketing-okrs"
      ? Target
      : category === "strengths"
        ? CheckCircle
        : category === "weaknesses"
          ? AlertTriangle
          : category === "opportunities"
            ? Lightbulb
            : category === "threats"
              ? Shield
              : category === "market-positioning"
                ? Megaphone
                : category === "buyer-persona"
                  ? UserRound
                  : category === "investment-opportunities"
                    ? TrendingUp
                    : Sparkles

  return <Icon aria-hidden="true" />
}
