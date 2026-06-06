"use client"

import { useEffect, useRef, useState } from "react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { ArrowRight } from "lucide-react"
import type { JobLocation } from "@/lib/job-request"

interface LocationStepProps {
  initialValue: JobLocation | null
  onNext: (location: JobLocation) => void
}

function isValidLocation(value: string): boolean {
  const trimmed = value.trim()
  if (trimmed.length < 2) return false
  // Accept a US zip code (5 digits) or any city string of 2+ chars
  return true
}

export function LocationStep({ initialValue, onNext }: LocationStepProps) {
  const [value, setValue] = useState(initialValue?.city ?? "")
  const [touched, setTouched] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  const error = touched && !isValidLocation(value)
    ? "Please enter a city or zip code (at least 2 characters)."
    : null

  const handleNext = () => {
    setTouched(true)
    if (!isValidLocation(value)) return
    const trimmed = value.trim()
    const isZip = /^\d{5}$/.test(trimmed)
    onNext(isZip ? { city: trimmed, zipCode: trimmed } : { city: trimmed })
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleNext()
  }

  return (
    <div className="space-y-6" aria-labelledby="location-heading">
      <div>
        <h2 id="location-heading" className="text-xl font-semibold">
          Where do you need help?
        </h2>
        <p className="text-muted-foreground mt-1 text-sm">
          Enter your city or zip code so we can find nearby providers.
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="location-input">City or zip code</Label>
        <Input
          id="location-input"
          ref={inputRef}
          placeholder="e.g., San Francisco or 94102"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onBlur={() => setTouched(true)}
          onKeyDown={handleKeyDown}
          aria-describedby={error ? "location-error" : undefined}
          aria-invalid={!!error}
        />
        {error && (
          <p
            id="location-error"
            role="alert"
            aria-live="polite"
            className="text-sm text-destructive"
          >
            {error}
          </p>
        )}
      </div>

      <Button onClick={handleNext} className="w-full sm:w-auto">
        Continue <ArrowRight className="ml-2 h-4 w-4" />
      </Button>
    </div>
  )
}
