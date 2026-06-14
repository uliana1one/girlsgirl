"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { submitVerificationVideo } from "@/lib/submit-verification-video"
import { pickRandomWordSet } from "@/lib/verification-words"
import { VerificationVideoForm } from "@/components/verification-video-form"
import { FeedbackWidget } from "@/components/feedback-widget"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { createClient } from "@/lib/supabase/client"
import { ArrowLeft, Loader2 } from "lucide-react"

export default function VerifyVideoPage() {
  const router = useRouter()
  const [verificationWords, setVerificationWords] = useState<string[]>(() => pickRandomWordSet())
  const [gateLoading, setGateLoading] = useState(true)
  const [gateError, setGateError] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    let cancelled = false

    async function gate() {
      const supabase = createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        router.replace("/auth/login")
        return
      }

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("verification_video_path")
        .eq("id", user.id)
        .maybeSingle()

      if (cancelled) return

      if (profileError) {
        setGateError(profileError.message)
        setGateLoading(false)
        return
      }

      if (profile?.verification_video_path) {
        router.replace("/dashboard")
        return
      }

      setGateLoading(false)
    }

    void gate()
    return () => {
      cancelled = true
    }
  }, [router])

  const regenerateWords = () => {
    setVerificationWords(pickRandomWordSet())
  }

  const handleComplete = async (blob: Blob) => {
    setSubmitting(true)
    setError(null)

    try {
      const result = await submitVerificationVideo(blob, verificationWords)
      if (!result.ok) {
        setError(result.message)
        return
      }
      window.location.assign("/dashboard")
    } catch {
      setError("An unexpected error occurred")
    } finally {
      setSubmitting(false)
    }
  }

  if (gateLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-background items-center justify-center px-4">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" aria-hidden />
        <p className="mt-4 text-sm text-muted-foreground">Loading…</p>
      </div>
    )
  }

  if (gateError) {
    return (
      <div className="min-h-screen flex flex-col bg-background items-center justify-center px-4">
        <Alert variant="destructive" className="max-w-md">
          <AlertDescription>{gateError}</AlertDescription>
        </Alert>
        <Link href="/dashboard" className="mt-6 text-primary underline text-sm">
          Back to dashboard
        </Link>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <div className="p-4">
        <Link
          href="/dashboard"
          className="inline-flex items-center text-muted-foreground hover:text-foreground transition-colors text-sm"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Dashboard
        </Link>
      </div>

      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl font-bold text-primary">Video Verification</CardTitle>
            <CardDescription>
              Record a short video saying the words below. You can do this after confirming your email.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <VerificationVideoForm
              verificationWords={verificationWords}
              onRegenerateWords={regenerateWords}
              onComplete={handleComplete}
              isSubmitting={submitting}
              error={error}
              submitLabel="Submit verification video"
            />
          </CardContent>
        </Card>
      </div>

      <FeedbackWidget />
    </div>
  )
}
