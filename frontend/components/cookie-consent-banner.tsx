"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { getConsentStatus, setConsentStatus, type ConsentStatus } from "@/lib/cookie-consent"

export function CookieConsentBanner() {
  const [status, setStatus] = useState<ConsentStatus | "loading">("loading")

  useEffect(() => {
    setStatus(getConsentStatus())
  }, [])

  const handleAccept = () => {
    setConsentStatus("accepted")
    setStatus("accepted")
  }

  const handleDecline = () => {
    setConsentStatus("declined")
    setStatus("declined")
  }

  // Not yet resolved or already decided — don't render
  if (status !== null) return null

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-label="Cookie consent"
      className="fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-background/95 backdrop-blur-sm px-4 py-4 shadow-lg"
    >
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <p className="flex-1 text-sm text-muted-foreground">
          We use cookies for authentication and, with your consent, first-party analytics to improve
          the product. No advertising or third-party trackers.{" "}
          <Link href="/cookies" className="text-primary underline underline-offset-2">
            Cookie policy
          </Link>
        </p>
        <div className="flex gap-2 shrink-0">
          <Button
            size="sm"
            variant="outline"
            onClick={handleDecline}
            aria-label="Decline non-essential cookies"
          >
            Decline
          </Button>
          <Button
            size="sm"
            onClick={handleAccept}
            aria-label="Accept all cookies"
          >
            Accept
          </Button>
        </div>
      </div>
    </div>
  )
}
