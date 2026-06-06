"use client"

import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { CheckCircle, Loader2 } from "lucide-react"

interface ApplyModalProps {
  open: boolean
  onClose: () => void
  request: {
    id: string
    title: string
  }
  providerId: string
}

export function ApplyModal({ open, onClose, request, providerId }: ApplyModalProps) {
  const [message, setMessage] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState(false)

  const messageError = message.trim().length > 0 && message.trim().length < 10
    ? "Please write at least 10 characters."
    : message.length > 1000
      ? "Message must be 1000 characters or fewer."
      : null

  const handleApply = async () => {
    setError(null)
    if (messageError) return
    setIsSubmitting(true)

    try {
      const supabase = createClient()
      const { error: insertError } = await supabase
        .from("provider_applications")
        .insert({
          request_id: request.id,
          provider_id: providerId,
          message: message.trim() || null,
        })

      if (insertError) {
        if (insertError.code === "23505") {
          setError("You have already applied to this request.")
        } else {
          setError(insertError.message)
        }
        return
      }

      setDone(true)
    } catch {
      setError("An unexpected error occurred. Please try again.")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleClose = () => {
    setMessage("")
    setError(null)
    setDone(false)
    onClose()
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Apply to request</DialogTitle>
          <DialogDescription className="line-clamp-2">{request.title}</DialogDescription>
        </DialogHeader>

        {done ? (
          <div className="py-6 flex flex-col items-center gap-3 text-center">
            <CheckCircle className="h-10 w-10 text-green-500" />
            <p className="font-medium">Application submitted!</p>
            <p className="text-sm text-muted-foreground">
              The admin has been notified and will review your application.
            </p>
            <Button onClick={handleClose} className="mt-2">Close</Button>
          </div>
        ) : (
          <div className="space-y-4">
            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <div className="space-y-2">
              <Label htmlFor="apply-message">
                Message{" "}
                <span className="text-muted-foreground font-normal">(optional)</span>
              </Label>
              <Textarea
                id="apply-message"
                placeholder="Briefly introduce yourself and explain why you're a good fit for this request..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="min-h-28 resize-y"
                aria-invalid={!!messageError}
              />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>{message.length} / 1000</span>
                {messageError && <span className="text-destructive">{messageError}</span>}
              </div>
            </div>

            <div className="flex gap-3 justify-end">
              <Button variant="outline" onClick={handleClose} disabled={isSubmitting}>
                Cancel
              </Button>
              <Button onClick={handleApply} disabled={isSubmitting || !!messageError}>
                {isSubmitting ? (
                  <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Submitting...</>
                ) : (
                  "Submit Application"
                )}
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
