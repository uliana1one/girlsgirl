"use client"

import { useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import {
  ArrowRight,
  Briefcase,
  Droplets,
  Hammer,
  HandshakeIcon,
  Key,
  Layers,
  Leaf,
  Package,
  Paintbrush,
  ShoppingBag,
  Sparkles,
  Thermometer,
  Triangle,
  Wrench,
  Zap,
} from "lucide-react"
import { cn } from "@/lib/utils"
import type { LucideIcon } from "lucide-react"

interface ServiceCategory {
  slug: string
  name: string
  Icon: LucideIcon
}

// Kept in sync with service_categories seed data (migrations 0012 + 0016)
const CATEGORIES: ServiceCategory[] = [
  { slug: "general",        name: "General help",          Icon: HandshakeIcon },
  { slug: "cleaning",       name: "Cleaning",              Icon: Sparkles },
  { slug: "moving",         name: "Moving & lifting",      Icon: Package },
  { slug: "errands",        name: "Errands",               Icon: ShoppingBag },
  { slug: "professional",   name: "Professional services", Icon: Briefcase },
  { slug: "plumbing",       name: "Plumbing",              Icon: Droplets },
  { slug: "carpentry",      name: "Carpentry & woodwork",  Icon: Hammer },
  { slug: "electrical",     name: "Electrical",            Icon: Zap },
  { slug: "painting",       name: "Painting & decorating", Icon: Paintbrush },
  { slug: "landscaping",    name: "Landscaping & gardening", Icon: Leaf },
  { slug: "tiling-flooring", name: "Tiling & flooring",   Icon: Layers },
  { slug: "heating-hvac",   name: "Heating & HVAC",        Icon: Thermometer },
  { slug: "roofing",        name: "Roofing",               Icon: Triangle },
  { slug: "locksmith",      name: "Locksmith",             Icon: Key },
  { slug: "appliance-repair", name: "Appliance repair",   Icon: Wrench },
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
        className="grid grid-cols-2 sm:grid-cols-3 gap-2"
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
                "flex flex-col items-center gap-2 p-3 rounded-xl border-2 transition-colors cursor-pointer",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                isSelected
                  ? "border-primary bg-primary/5 text-primary"
                  : "border-border hover:border-primary/40 text-foreground",
              )}
            >
              <cat.Icon className="h-5 w-5" aria-hidden="true" />
              <span className="text-xs font-medium text-center leading-tight">{cat.name}</span>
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
