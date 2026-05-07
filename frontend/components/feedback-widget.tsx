"use client"

import { useState } from "react"
import { MessageCircleQuestion, X, Send, Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { createClient } from "@/lib/supabase/client"

export function FeedbackWidget() {
  const [isOpen, setIsOpen] = useState(false)
  const [message, setMessage] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = async () => {
    if (!message.trim()) return
    
    setIsSubmitting(true)
    try {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      
      await supabase.from("feedback").insert({
        user_id: user?.id || null,
        message: message.trim(),
        page_url: window.location.pathname,
      })
      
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
          
          {submitted ? (
            <div className="flex items-center justify-center gap-2 py-8 text-primary">
              <Check className="h-5 w-5" />
              <span className="font-medium">Thank you!</span>
            </div>
          ) : (
            <>
              <Textarea
                placeholder="Can&apos;t find a function? Have a suggestion? Let us know..."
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
          onClick={() => setIsOpen(true)}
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
