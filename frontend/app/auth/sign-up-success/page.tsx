"use client"

import { Suspense } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { FeedbackWidget } from "@/components/feedback-widget"
import { Mail, ArrowRight } from "lucide-react"

function SignUpSuccessInner() {
  const searchParams = useSearchParams()
  /** @deprecated older sign-up flow; still linked from cached emails / bookmarks */
  const legacyPendingVideo = searchParams.get("pending") === "video"

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <Card className="w-full max-w-md text-center">
          <CardHeader>
            <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
              <Mail className="h-8 w-8 text-primary" />
            </div>
            <CardTitle className="text-2xl font-bold">Check Your Email</CardTitle>
            <CardDescription>
              We&apos;ve sent you a confirmation link
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <p className="text-muted-foreground">
              Please check your inbox (and spam) and click the confirmation link from Supabase to
              activate your account.
            </p>

            {legacyPendingVideo ? (
              <div className="bg-accent/50 rounded-xl p-4 text-left">
                <p className="text-sm text-muted-foreground">
                  <strong className="text-foreground">Next step:</strong> after you confirm your email,{" "}
                  <strong className="text-foreground">log in</strong>, then go to{" "}
                  <Link href="/auth/verify-video" className="text-primary underline font-medium">
                    Record verification video
                  </Link>{" "}
                  to finish signup.
                </p>
              </div>
            ) : null}

            <div className="bg-accent/50 rounded-xl p-4">
              <p className="text-sm text-muted-foreground">
                <strong className="text-foreground">What happens next?</strong>
                <br />
                1. Confirm your email
                <br />
                2. Log in
                <br />
                3. Record your verification video (from the dashboard or the link after login)
                <br />
                4. We review your video and finish setting up your account
              </p>
            </div>

            <Link href="/auth/login">
              <Button className="w-full">
                Go to Login
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>

      <FeedbackWidget />
    </div>
  )
}

export default function SignUpSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex flex-col bg-background items-center justify-center px-4">
          <p className="text-muted-foreground text-sm">Loading…</p>
        </div>
      }
    >
      <SignUpSuccessInner />
    </Suspense>
  )
}
