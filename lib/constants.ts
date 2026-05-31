import type { BusinessObjective, Product, Segment } from "@/lib/types"

export const products: Product[] = [
  {
    id: "electric-cars",
    name: "Electric Cars",
    description: "Mass-market EVs with connected software, range confidence, and lower lifetime operating costs.",
  },
  {
    id: "coffee",
    name: "Coffee",
    description: "Premium everyday coffee spanning at-home rituals, ready-to-drink formats, and cafe occasions.",
  },
  {
    id: "home-fitness-equipment",
    name: "Home Fitness Equipment",
    description: "Connected strength and cardio equipment designed for flexible routines at home.",
  },
  {
    id: "cybersecurity-software",
    name: "Cybersecurity Software",
    description: "Modern security software for risk visibility, prevention, detection, and response.",
  },
  {
    id: "meal-delivery",
    name: "Meal Delivery",
    description: "Convenient prepared meals and kits optimized for busy households and repeat usage.",
  },
]

export const objectives: BusinessObjective[] = [
  {
    id: "increase-awareness",
    name: "Increase Awareness",
    description: "Make the segment understand the brand, category, and core point of difference.",
  },
  {
    id: "increase-consideration",
    name: "Increase Consideration",
    description: "Move qualified prospects from awareness to active evaluation and shortlist inclusion.",
  },
  {
    id: "increase-sales",
    name: "Increase Sales",
    description: "Convert demand into purchases, subscriptions, trials, or pipeline.",
  },
  {
    id: "improve-retention",
    name: "Improve Retention",
    description: "Reduce churn and deepen usage among existing customers.",
  },
  {
    id: "enter-new-market",
    name: "Enter a New Market",
    description: "Validate and launch into a segment or geography where the product has room to grow.",
  },
]

export const segments: Segment[] = [
  {
    id: "gen-z-creators",
    name: "Gen Z Creators",
    description: "Digitally native creators who value identity, speed, community proof, and monetizable self-expression.",
  },
  {
    id: "urban-climate-advocates",
    name: "Urban Climate Advocates",
    description: "City-based consumers who prioritize sustainability, public credibility, and lower-impact choices.",
  },
  {
    id: "cost-sensitive-smb-owners",
    name: "Cost-Sensitive SMB Owners",
    description: "Pragmatic small-business operators who need clear ROI, low switching friction, and predictable costs.",
  },
  {
    id: "retired-diyers",
    name: "Retired DIYers",
    description: "Hands-on retirees who value independence, practical guidance, durability, and accessible support.",
  },
  {
    id: "enterprise-it-leaders",
    name: "Enterprise IT Leaders",
    description: "Technical decision makers balancing security, governance, integration, reliability, and vendor risk.",
  },
]
