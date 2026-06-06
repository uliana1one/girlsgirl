"use client"

const CONSENT_KEY = "gg_cookie_consent"

export type ConsentStatus = "accepted" | "declined" | null

export function getConsentStatus(): ConsentStatus {
  if (typeof window === "undefined") return null
  try {
    const val = window.localStorage.getItem(CONSENT_KEY)
    if (val === "accepted" || val === "declined") return val
    return null
  } catch {
    return null
  }
}

export function setConsentStatus(status: "accepted" | "declined"): void {
  if (typeof window === "undefined") return
  try {
    window.localStorage.setItem(CONSENT_KEY, status)
  } catch {
    /* localStorage blocked */
  }
}

export function hasConsented(): boolean {
  return getConsentStatus() === "accepted"
}
