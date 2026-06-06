"use client"

import { useEffect, useRef, useState } from "react"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { ArrowRight } from "lucide-react"

const MIN_CHARS = 20
const MAX_CHARS = 2000

interface DescriptionStepProps {
  initialValue: string
  onNext: (description: string) => void
}

export function DescriptionStep({ initialValue, onNext }: DescriptionStepProps) {
  const [value, setValue] = useState(initialValue)
  const [touched, setTouched] = useState(false)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    textareaRef.current?.focus()
  }, [])

  const trimmed = value.trim()
  const charCount = value.length
  const tooShort = trimmed.length < MIN_CHARS
  const tooLong = charCount > MAX_CHARS
  const isValid = !tooShort && !tooLong

  const error = touched && !isValid
    ? tooShort
      ? `Please add at least ${MIN_CHARS - trimmed.length} more character${MIN_CHARS - trimmed.length !== 1 ? "s" : ""}.`
      : `Description must be ${MAX_CHARS} characters or fewer (${charCount - MAX_CHARS} over).`
    : null

  const handleNext = () => {
    setTouched(true)
    if (!isValid) return
    onNext(trimmed)
  }

  const nearLimit = charCount > MAX_CHARS * 0.9

  return (
    <div className="space-y-6" aria-labelledby="description-heading">
      <div>
        <h2 id="description-heading" className="text-xl font-semibold">
          Describe your request
        </h2>
        <p className="text-muted-foreground mt-1 text-sm">
          Tell providers what you need, any special requirements, and your timeline.
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="description-input">
          Description{" "}
          <span className="text-muted-foreground font-normal">
            (min. {MIN_CHARS} characters)
          </span>
        </Label>
        <Textarea
          id="description-input"
          ref={textareaRef}
          placeholder="e.g., I need help cleaning a 2-bedroom apartment before a move-out inspection on Friday. Focus on kitchen and bathrooms."
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onBlur={() => setTouched(true)}
          className="min-h-36 resize-y"
          aria-describedby={error ? "description-error" : "description-hint"}
          aria-invalid={!!error}
        />
        <div
          id="description-hint"
          className="flex justify-between text-xs text-muted-foreground"
        >
          <span>{charCount} / {MAX_CHARS}</span>
          {tooShort && (
            <span className={touched ? "text-destructive" : ""}>
              {MIN_CHARS - trimmed.length} more needed
            </span>
          )}
          {nearLimit && !tooShort && (
            <span className={tooLong ? "text-destructive font-medium" : "text-amber-600"}>
              {MAX_CHARS - charCount} remaining
            </span>
          )}
        </div>
        {error && (
          <p
            id="description-error"
            role="alert"
            aria-live="polite"
            className="text-sm text-destructive"
          >
            {error}
          </p>
        )}
      </div>

      <Button onClick={handleNext} disabled={!isValid} className="w-full sm:w-auto">
        Continue <ArrowRight className="ml-2 h-4 w-4" />
      </Button>
    </div>
  )
}
