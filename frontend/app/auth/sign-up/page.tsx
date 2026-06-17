"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { createClient } from "@/lib/supabase/client"
import { submitVerificationVideo } from "@/lib/submit-verification-video"
import { pickRandomWordSet } from "@/lib/verification-words"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { FeedbackWidget } from "@/components/feedback-widget"
import { VerificationVideoForm } from "@/components/verification-video-form"
import { track, trackOncePerSession } from "@/lib/analytics"
import { SIGNUP_COMPLETE, SIGNUP_START } from "@/lib/analytics-events"
import { ArrowLeft, ArrowRight, Loader2 } from "lucide-react"

export default function SignUpPage() {
  useEffect(() => { window.location.replace("/#waitlist") }, [])

  const router = useRouter()
  const [step, setStep] = useState<1 | 2>(1)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [fullName, setFullName] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [termsAccepted, setTermsAccepted] = useState(false)

  const [verificationWords, setVerificationWords] = useState<string[]>(() => pickRandomWordSet())

  useEffect(() => {
    trackOncePerSession(SIGNUP_START)
  }, [])

  const regenerateWords = () => {
    setVerificationWords(pickRandomWordSet())
  }

  const handleCreateAccount = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!termsAccepted) {
      setError("You must accept the Terms & Conditions to create an account")
      return
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters")
      return
    }

    setIsLoading(true)

    try {
      const supabase = createClient()

      const emailRedirectTo = `${window.location.origin}/auth/callback`

      const { data, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo,
          data: {
            full_name: fullName,
          },
        },
      })

      if (signUpError) {
        if (/database error saving new user/i.test(signUpError.message)) {
          setError(
            "We couldn’t create your account because a database step failed after signup. " +
              "Common fix: in Supabase SQL Editor, re-run the latest webhooks/install.sql " +
              "(replace BACKEND_URL and WEBHOOK_SECRET) so profile webhooks don’t block signup; " +
              "then check Postgres logs for gg_webhook_profile_insert_notify.",
          )
          return
        }
        const msg =
          /failed to fetch|networkerror|load failed/i.test(signUpError.message)
            ? "We couldn't reach the server. Check your connection and try again."
            : signUpError.message
        setError(msg)
        return
      }

      if (!data.user) {
        setError("Sign up didn't return a user. Please try again.")
        return
      }

      // Email confirmation on: no session yet — finish confirmation first; record video after login.
      if (!data.session) {
        router.push("/auth/sign-up-success")
        return
      }

      // Persist terms acceptance timestamp
      await supabase
        .from("profiles")
        .update({ terms_accepted_at: new Date().toISOString() })
        .eq("id", data.user.id)

      setError(null)
      setStep(2)
    } catch {
      setError("An unexpected error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  const handleVerificationComplete = async (blob: Blob) => {
    setIsLoading(true)
    setError(null)

    try {
      const result = await submitVerificationVideo(blob, verificationWords)
      if (!result.ok) {
        setError(result.message)
        return
      }

      void track(SIGNUP_COMPLETE)
      router.push("/auth/sign-up-success")
    } catch {
      setError("An unexpected error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <div className="p-4">
        <Link href="/" className="inline-flex items-center text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Home
        </Link>
      </div>

      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl font-bold text-primary">
              {step === 1 ? "Join Girl's Girl" : "Video Verification"}
            </CardTitle>
            <CardDescription>
              {step === 1
                ? "Create your account first. If email confirmation is on, you’ll verify your inbox before recording."
                : "Record a short video saying the words below"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {step === 1 && error && (
              <Alert variant="destructive" className="mb-4">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {step === 1 ? (
              <form onSubmit={handleCreateAccount} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="fullName">Full Name</Label>
                  <Input
                    id="fullName"
                    type="text"
                    placeholder="Your name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="At least 6 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={6}
                  />
                </div>

                <div className="flex items-start gap-3">
                  <Checkbox
                    id="termsAccepted"
                    checked={termsAccepted}
                    onCheckedChange={(checked) => setTermsAccepted(checked === true)}
                    aria-required="true"
                    aria-describedby="terms-description"
                  />
                  <Label
                    htmlFor="termsAccepted"
                    id="terms-description"
                    className="text-sm font-normal leading-snug cursor-pointer"
                  >
                    I agree to the{" "}
                    <a href="/terms" target="_blank" rel="noopener noreferrer" className="text-primary underline">
                      Terms &amp; Conditions
                    </a>{" "}
                    and{" "}
                    <a href="/privacy" target="_blank" rel="noopener noreferrer" className="text-primary underline">
                      Privacy Policy
                    </a>
                  </Label>
                </div>

                <Button type="submit" className="w-full" disabled={isLoading || !termsAccepted}>
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Creating account…
                    </>
                  ) : (
                    <>
                      Create account
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </>
                  )}
                </Button>
              </form>
            ) : (
              <VerificationVideoForm
                verificationWords={verificationWords}
                onRegenerateWords={regenerateWords}
                onComplete={handleVerificationComplete}
                isSubmitting={isLoading}
                error={error}
                submitLabel="Complete sign up"
              />
            )}
          </CardContent>
          {step === 1 && (
            <CardFooter className="flex justify-center">
              <p className="text-sm text-muted-foreground">
                Already have an account?{" "}
                <Link href="/auth/login" className="text-primary hover:underline font-medium">
                  Sign in
                </Link>
              </p>
            </CardFooter>
          )}
        </Card>
      </div>

      <FeedbackWidget />
    </div>
  )
}
