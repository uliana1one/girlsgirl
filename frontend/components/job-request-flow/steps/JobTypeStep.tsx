"use client"

import { useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { ArrowRight } from "lucide-react"
import { cn } from "@/lib/utils"

interface ServiceCategory {
  slug: string
  name: string
  icon: string
}

// Kept in sync with service_categories seed data in migration 0012
const CATEGORIES: ServiceCategory[] = [
  { slug: "general",      name: "General help",          icon: "🤝" },
  { slug: "cleaning",     name: "Cleaning",              icon: "🧹" },
  { slug: "moving",       name: "Moving & lifting",      icon: "📦" },
  { slug: "errands",      name: "Errands",               icon: "🛍️" },
  { slug: "professional", name: "Professional services", icon: "💼" },
]

interface JobTypeStepProps {
  initialValue: string | null
  onNext: (jobTypeSlug: string) => void
}

export function JobTypeStep({ initialValue, onNext }: JobTypeStepProps) {
  const [selected, setSelected] = useState<string | null>(initialValue)
  const [touched, setTouched] = useState(false)
  const headingRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    headingRef.current?.focus()
  }, [])

  const error = touched && !selected
    ? "Please select a job type to continue."
    : null

  const handleNext = () => {
    setTouched(true)
    if (!selected) return
    onNext(selected)
  }

  return (
    <div className="space-y-6" aria-labelledby="job-type-heading">
      <div>
        <h2
          id="job-type-heading"
          ref={headingRef}
          tabIndex={-1}
          className="text-xl font-semibold outline-none"
        >
          What type of job is this?
        </h2>
        <p className="text-muted-foreground mt-1 text-sm">
          Select the category that best describes what you need.
        </p>
      </div>

      <div
        role="radiogroup"
        aria-labelledby="job-type-heading"
        aria-required="true"
        className="grid grid-cols-2 sm:grid-cols-3 gap-3"
      >
        {CATEGORIES.map((cat) => {
          const isSelected = selected === cat.slug
          return (
            <button
              key={cat.slug}
              role="radio"
              aria-checked={isSelected}
              onClick={() => { setSelected(cat.slug); setTouched(true) }}
              className={cn(
                "flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-colors cursor-pointer",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                isSelected
                  ? "border-primary bg-primary/5 text-primary"
                  : "border-border hover:border-primary/40 text-foreground",
              )}
            >
              <span className="text-3xl" aria-hidden="true">{cat.icon}</span>
              <span className="text-sm font-medium text-center">{cat.name}</span>
            </button>
          )
        })}
      </div>

      {error && (
        <p role="alert" aria-live="polite" className="text-sm text-destructive">
          {error}
        </p>
      )}

      <Button onClick={handleNext} disabled={!selected} className="w-full sm:w-auto">
        Continue <ArrowRight className="ml-2 h-4 w-4" />
      </Button>
    </div>
  )
}
