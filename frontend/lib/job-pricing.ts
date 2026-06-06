/**
 * Price range display data for each service category.
 * Kept in a config object so the UI never hardcodes $ figures.
 */

export interface PriceRange {
  min: number
  max: number
  avg: number
  unit: "hour" | "job"
}

const PRICE_RANGES: Record<string, PriceRange> = {
  general:      { min: 25,  max: 150,  avg: 65,  unit: "hour" },
  cleaning:     { min: 80,  max: 300,  avg: 150, unit: "job"  },
  moving:       { min: 100, max: 500,  avg: 220, unit: "job"  },
  errands:      { min: 20,  max: 100,  avg: 45,  unit: "hour" },
  professional: { min: 75,  max: 500,  avg: 175, unit: "hour" },
}

const FALLBACK: PriceRange = { min: 25, max: 300, avg: 100, unit: "hour" }

export function getPriceRange(jobTypeSlug: string | null): PriceRange {
  if (!jobTypeSlug) return FALLBACK
  return PRICE_RANGES[jobTypeSlug] ?? FALLBACK
}

export function formatPriceRange(range: PriceRange): string {
  return `$${range.min}–$${range.max} per ${range.unit}, avg. $${range.avg}`
}
