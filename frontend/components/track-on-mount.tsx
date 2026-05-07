"use client"

import { useEffect } from "react"

import { trackOncePerSession } from "@/lib/analytics"

interface TrackOnMountProps {
  event: string
}

export function TrackOnMount({ event }: TrackOnMountProps) {
  useEffect(() => {
    trackOncePerSession(event)
  }, [event])

  return null
}
