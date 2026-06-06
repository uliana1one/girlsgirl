"use client"

import { useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { ArrowRight } from "lucide-react"
import { getPriceRange, formatPriceRange } from "@/lib/job-pricing"

interface PricePreviewStepProps {
  jobTypeSlug: string | null
  onNext: () => void
}

export function PricePreviewStep({ jobTypeSlug, onNext }: PricePreviewStepProps) {
  const range = getPriceRange(jobTypeSlug)
  const headingRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    headingRef.current?.focus()
  }, [])

  return (
    <div className="space-y-6" aria-labelledby="price-heading">
      <div>
        <h2
          id="price-heading"
          ref={headingRef}
          tabIndex={-1}
          className="text-xl font-semibold outline-none"
        >
          Typical price range
        </h2>
        <p className="text-muted-foreground mt-1 text-sm">
          This is an estimate based on similar requests — your budget is set later.
        </p>
      </div>

      <div
        className="rounded-2xl border border-border bg-accent/30 p-6 text-center space-y-2"
        aria-label="Price estimate"
      >
        <p className="text-4xl font-bold text-primary">
          ${range.min}–${range.max}
        </p>
        <p className="text-muted-foreground text-sm">per {range.unit}</p>
        <p className="text-sm font-medium">Average: ${range.avg}</p>
      </div>

      <p className="text-xs text-muted-foreground">
        Prices vary by provider experience, location, and scope of work.
        {" "}{formatPriceRange(range)}.
      </p>

      <Button onClick={onNext} className="w-full sm:w-auto">
        Got it, continue <ArrowRight className="ml-2 h-4 w-4" />
      </Button>
    </div>
  )
}
