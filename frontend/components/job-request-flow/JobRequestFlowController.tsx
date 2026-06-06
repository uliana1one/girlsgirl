"use client"

import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2 } from "lucide-react"
import { useJobRequestReducer } from "@/hooks/use-job-request-reducer"
import type { JobLocation } from "@/lib/job-request"
import { LocationStep }    from "./steps/LocationStep"
import { JobTypeStep }     from "./steps/JobTypeStep"
import { PricePreviewStep } from "./steps/PricePreviewStep"
import { DescriptionStep } from "./steps/DescriptionStep"
import { PhotoUploadStep } from "./steps/PhotoUploadStep"

const TOTAL_STEPS = 5

interface StepMeta {
  label: string
}

const STEP_META: StepMeta[] = [
  { label: "Location" },
  { label: "Job type" },
  { label: "Pricing" },
  { label: "Description" },
  { label: "Photos" },
]

interface Request {
  id: string
  title: string
  description: string
  city: string | null
  budget: string | null
  status: string
  created_at: string
  photos?: string[] | null
}

interface JobRequestFlowControllerProps {
  userId: string
  onComplete: (newRequest: Request) => void
  preferredProviderId?: string
}

async function uploadPhotos(
  userId: string,
  requestId: string,
  photos: readonly File[],
): Promise<string[]> {
  if (photos.length === 0) return []
  const supabase = createClient()
  const paths: string[] = []
  for (const file of photos) {
    const ext = file.name.split(".").pop() ?? "jpg"
    // Path must start with userId/ so it matches the storage INSERT policy
    const path = `${userId}/requests/${requestId}/${Date.now()}.${ext}`
    const { error } = await supabase.storage
      .from("verifications")
      .upload(path, file, { upsert: false })
    if (!error) paths.push(path)
  }
  return paths
}

export function JobRequestFlowController({
  userId,
  onComplete,
  preferredProviderId,
}: JobRequestFlowControllerProps) {
  const [step, setStep] = useState(1)
  const { state, dispatch } = useJobRequestReducer()
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const currentMeta = STEP_META[step - 1]

  // ── Step navigation ────────────────────────────────────────────────────────

  const handleLocationNext = (location: JobLocation) => {
    dispatch({ type: "SET_LOCATION", payload: location })
    setStep(2)
  }

  const handleJobTypeNext = (jobType: string) => {
    dispatch({ type: "SET_JOB_TYPE", payload: jobType })
    setStep(3)
  }

  const handlePriceNext = () => {
    setStep(4)
  }

  const handleDescriptionNext = (description: string) => {
    dispatch({ type: "SET_DESCRIPTION", payload: description })
    setStep(5)
  }

  const handlePhotosNext = async (photos: readonly File[]) => {
    dispatch({ type: "SET_PHOTOS", payload: photos })
    await submit(photos)
  }

  const handleSkipPhotos = async () => {
    await submit([])
  }

  const handleBack = () => {
    setStep((s) => Math.max(1, s - 1))
  }

  // ── Submit ─────────────────────────────────────────────────────────────────

  const submit = async (photos: readonly File[]) => {
    setSubmitting(true)
    setSubmitError(null)

    try {
      const supabase = createClient()

      // Derive title from job type + location (simple but readable)
      const jobTypeLabel = state.jobType
        ? state.jobType.charAt(0).toUpperCase() + state.jobType.slice(1).replace("-", " ")
        : "Service"
      const title = `${jobTypeLabel} help in ${state.location?.city ?? "my area"}`

      const { data: newRequest, error: insertError } = await supabase
        .from("requests")
        .insert({
          user_id: userId,
          title,
          description: state.description,
          city: state.location?.city ?? null,
          ...(preferredProviderId ? { preferred_provider_id: preferredProviderId } : {}),
        })
        .select("id, title, description, city, budget, status, created_at, photos")
        .single()

      if (insertError || !newRequest) {
        setSubmitError(insertError?.message ?? "Failed to submit request. Please try again.")
        return
      }

      // Upload photos after insert so we have the request ID
      if (photos.length > 0) {
        const paths = await uploadPhotos(userId, newRequest.id, photos)
        if (paths.length > 0) {
          await supabase
            .from("requests")
            .update({ photos: paths })
            .eq("id", newRequest.id)
        }
      }

      onComplete(newRequest as Request)
    } catch {
      setSubmitError("An unexpected error occurred. Please try again.")
    } finally {
      setSubmitting(false)
    }
  }

  // ── Render ─────────────────────────────────────────────────────────────────

  if (submitting) {
    return (
      <div
        className="flex flex-col items-center justify-center py-16 gap-4"
        aria-busy="true"
        aria-label="Submitting your request"
      >
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-muted-foreground">Submitting your request…</p>
      </div>
    )
  }

  return (
    <div className="max-w-[560px] mx-auto w-full">
      {/* Progress bar */}
      <div className="mb-6" aria-label={`Step ${step} of ${TOTAL_STEPS}: ${currentMeta.label}`}>
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-foreground">
            Step {step} of {TOTAL_STEPS}
          </span>
          <span className="text-sm text-muted-foreground">{currentMeta.label}</span>
        </div>
        <div
          className="h-1.5 bg-border rounded-full overflow-hidden"
          role="progressbar"
          aria-valuenow={step}
          aria-valuemin={1}
          aria-valuemax={TOTAL_STEPS}
        >
          <div
            className="h-full bg-primary transition-all duration-300"
            style={{ width: `${(step / TOTAL_STEPS) * 100}%` }}
          />
        </div>
      </div>

      {/* Back link */}
      {step > 1 && (
        <button
          onClick={handleBack}
          className="text-sm text-muted-foreground hover:text-foreground mb-4 underline underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
          aria-label="Go back to previous step"
        >
          ← Back
        </button>
      )}

      {submitError && (
        <Alert variant="destructive" className="mb-4">
          <AlertDescription>{submitError}</AlertDescription>
        </Alert>
      )}

      {/* Step content */}
      <div className="rounded-2xl border border-border p-6 bg-card">
        {step === 1 && (
          <LocationStep
            initialValue={state.location}
            onNext={handleLocationNext}
          />
        )}
        {step === 2 && (
          <JobTypeStep
            initialValue={state.jobType}
            onNext={handleJobTypeNext}
          />
        )}
        {step === 3 && (
          <PricePreviewStep
            jobTypeSlug={state.jobType}
            onNext={handlePriceNext}
          />
        )}
        {step === 4 && (
          <DescriptionStep
            initialValue={state.description}
            onNext={handleDescriptionNext}
          />
        )}
        {step === 5 && (
          <PhotoUploadStep
            initialPhotos={state.photos}
            onNext={handlePhotosNext}
            onSkip={handleSkipPhotos}
          />
        )}
      </div>
    </div>
  )
}
