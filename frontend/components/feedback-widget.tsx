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

  const openWidget = () => {
    setIsOpen(true)
    void track(FEEDBACK_OPEN)
  }

  const handleSubmit = async () => {
    if (!message.trim()) return

    setIsSubmitting(true)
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
          return
        }

        void fetch("/api/triggers/feedback-notify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: row.id }),
          credentials: "include",
        }).catch(() => {})
      } else {
        const { error } = await supabase.from("feedback").insert(payload)
        if (error) {
          console.error("Failed to submit feedback:", error)
          return
        }

        void fetch("/api/triggers/feedback-notify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            anon: true,
            message: trimmed,
            page_url: pageUrl,
          }),
          credentials: "include",
        }).catch(() => {})
      }

      void track(FEEDBACK_SUBMIT)
      setSubmitted(true)
      setMessage("")
      setTimeout(() => {
        setIsOpen(false)
        setSubmitted(false)
      }, 2000)
    } catch (error) {
      console.error("Failed to submit feedback:", error)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {isOpen ? (
        <div className="bg-card border border-border rounded-2xl shadow-xl p-4 w-80 animate-in slide-in-from-bottom-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-foreground">Send Feedback</h3>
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
            <div className="flex items-center justify-center gap-2 py-8 text-primary">
              <Check className="h-5 w-5" />
              <span className="font-medium">Thank you!</span>
            </div>
          ) : (
            <>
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
