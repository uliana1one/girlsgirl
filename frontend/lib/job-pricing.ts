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
  // Original categories
  general:            { min: 25,  max: 150,  avg: 65,  unit: "hour" },
  cleaning:           { min: 80,  max: 300,  avg: 150, unit: "job"  },
  moving:             { min: 100, max: 500,  avg: 220, unit: "job"  },
  errands:            { min: 20,  max: 100,  avg: 45,  unit: "hour" },
  professional:       { min: 75,  max: 500,  avg: 175, unit: "hour" },
  // Trades categories
  plumbing:           { min: 80,  max: 300,  avg: 150, unit: "hour" },
  carpentry:          { min: 60,  max: 250,  avg: 120, unit: "hour" },
  electrical:         { min: 80,  max: 300,  avg: 150, unit: "hour" },
  painting:           { min: 200, max: 800,  avg: 400, unit: "job"  },
  landscaping:        { min: 50,  max: 200,  avg: 90,  unit: "hour" },
  "tiling-flooring":  { min: 200, max: 600,  avg: 350, unit: "job"  },
  "heating-hvac":     { min: 80,  max: 350,  avg: 180, unit: "hour" },
  roofing:            { min: 300, max: 1500, avg: 700, unit: "job"  },
  locksmith:          { min: 50,  max: 200,  avg: 100, unit: "job"  },
  "appliance-repair": { min: 60,  max: 250,  avg: 130, unit: "job"  },
}

const FALLBACK: PriceRange = { min: 25, max: 300, avg: 100, unit: "hour" }

export function getPriceRange(jobTypeSlug: string | null): PriceRange {
  if (!jobTypeSlug) return FALLBACK
  return PRICE_RANGES[jobTypeSlug] ?? FALLBACK
}

export function formatPriceRange(range: PriceRange): string {
  return `$${range.min}–$${range.max} per ${range.unit}, avg. $${range.avg}`
}
