"use client"

import { useState } from "react"
import { MessageCircleQuestion, X, Send, Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { createClient } from "@/lib/supabase/client"
import { track } from "@/lib/analytics"
import { FEEDBACK_OPEN, FEEDBACK_SUBMIT } from "@/lib/analytics-events"

export function FeedbackWidget() {
  const [isOpen, setIsOpen] = useState(false)
  const [message, setMessage] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  /** Set when feedback row saved but admin notify missed env or failed (still success for user). */
  const [postSubmitNotice, setPostSubmitNotice] = useState<string | null>(null)
  /** Set when Supabase insert fails (permission, rate limit, etc.). */
  const [submitError, setSubmitError] = useState<string | null>(null)

  const openWidget = () => {
    setIsOpen(true)
    setPostSubmitNotice(null)
    setSubmitError(null)
    void track(FEEDBACK_OPEN)
  }

  const notifyAdmin = async (body: Record<string, unknown>) => {
    const res = await fetch("/api/triggers/feedback-notify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      credentials: "include",
    })
    const data = (await res.json().catch(() => ({}))) as {
      ok?: boolean
      skipped?: boolean
      error?: string
      hint?: string
      upstreamStatus?: number
      upstreamDetail?: string
    }
    if (!res.ok) {
      const base =
        "Your feedback was saved, but we couldn’t notify the team automatically."
      const hint = typeof data.hint === "string" ? data.hint : ""
      const detail =
        typeof data.upstreamDetail === "string" ? data.upstreamDetail : ""
      const parts = [base]
      if (hint) parts.push(hint)
      if (detail && !hint.includes(detail)) parts.push(`(${detail})`)
      setPostSubmitNotice(parts.join(" "))
      return
    }
    if (data.skipped) {
      setPostSubmitNotice(
        "Your feedback was saved. Set BACKEND_URL and WEBHOOK_SECRET on the site host (Vercel) to receive admin emails.",
      )
    }
  }

  const handleSubmit = async () => {
    if (!message.trim()) return

    setIsSubmitting(true)
    setPostSubmitNotice(null)
    setSubmitError(null)
    try {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      const trimmed = message.trim()
      const pageUrl = window.location.pathname

      const payload = {
        user_id: user?.id || null,
        message: trimmed,
        page_url: pageUrl,
      }

      if (user) {
        const { data: row, error } = await supabase
          .from("feedback")
          .insert(payload)
          .select("id")
          .single()

        if (error) {
          console.error("Failed to submit feedback:", error)
          setSubmitError(
            error.message ||
              "Could not save your feedback (database error). Please try again or email us.",
          )
          return
        }

        try {
          await notifyAdmin({ id: row.id })
        } catch {
          setPostSubmitNotice(
            "Your feedback was saved, but notifying the team failed (network error).",
          )
        }
      } else {
        const { error } = await supabase.from("feedback").insert(payload)
        if (error) {
          console.error("Failed to submit feedback:", error)
          setSubmitError(
            error.message ||
              "Could not save your feedback (database error). Please try again or email us.",
          )
          return
        }

        try {
          await notifyAdmin({
            anon: true,
            message: trimmed,
            page_url: pageUrl,
          })
        } catch {
          setPostSubmitNotice(
            "Your feedback was saved, but notifying the team failed (network error).",
          )
        }
      }

      void track(FEEDBACK_SUBMIT)
      setSubmitted(true)
      setMessage("")
      setTimeout(() => {
        setIsOpen(false)
        setSubmitted(false)
        setPostSubmitNotice(null)
        setSubmitError(null)
      }, 4000)
    } catch (error) {
      console.error("Failed to submit feedback:", error)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="fixed bottom-6 right-6 z-50 font-sans">
      {isOpen ? (
        <div className="bg-card border border-border rounded-2xl shadow-xl p-4 w-80 animate-in slide-in-from-bottom-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-sans font-semibold text-foreground">Send Feedback</h3>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => setIsOpen(false)}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
          <p className="text-sm text-muted-foreground mb-3">
            or email the founder at{" "}
            <a href="mailto:zawulyana@gmail.com" className="text-primary hover:underline font-medium">
              zawulyana@gmail.com
            </a>.
          </p>
     
          
          {submitted ? (
            <div className="flex flex-col items-center gap-2 py-8 text-center px-1">
              <div className="flex items-center justify-center gap-2 text-primary">
                <Check className="h-5 w-5" />
                <span className="font-medium">Thank you!</span>
              </div>
              {postSubmitNotice ? (
                <p className="text-xs text-amber-800 dark:text-amber-200 max-w-full">{postSubmitNotice}</p>
              ) : null}
            </div>
          ) : (
            <>
              {submitError ? (
                <p className="text-xs text-destructive mb-2" role="alert">
                  {submitError}
                </p>
              ) : null}
              <Textarea
                placeholder="Can&apos;t find a function? Have an issue? Let us know! We'll try to respond within 24 hours."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="min-h-24 resize-none mb-3"
              />
              <Button
                onClick={handleSubmit}
                disabled={!message.trim() || isSubmitting}
                className="w-full"
              >
                <Send className="h-4 w-4 mr-2" />
                {isSubmitting ? "Sending..." : "Send Feedback"}
              </Button>
            </>
          )}
        </div>
      ) : (
        <Button
          onClick={openWidget}
          size="lg"
          className="rounded-full shadow-lg h-14 w-14 p-0"
        >
          <MessageCircleQuestion className="h-6 w-6" />
          <span className="sr-only">Send Feedback</span>
        </Button>
      )}
    </div>
  )
}
