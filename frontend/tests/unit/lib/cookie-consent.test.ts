import { afterEach, describe, expect, it } from "vitest"
import { getConsentStatus, hasConsented, setConsentStatus } from "@/lib/cookie-consent"

const KEY = "gg_cookie_consent"

afterEach(() => {
  localStorage.removeItem(KEY)
})

describe("getConsentStatus", () => {
  it("returns null when no value stored", () => {
    expect(getConsentStatus()).toBeNull()
  })

  it("returns accepted after accepting", () => {
    localStorage.setItem(KEY, "accepted")
    expect(getConsentStatus()).toBe("accepted")
  })

  it("returns declined after declining", () => {
    localStorage.setItem(KEY, "declined")
    expect(getConsentStatus()).toBe("declined")
  })

  it("returns null for an unrecognised stored value", () => {
    localStorage.setItem(KEY, "yes-please")
    expect(getConsentStatus()).toBeNull()
  })
})

describe("setConsentStatus", () => {
  it("persists accepted", () => {
    setConsentStatus("accepted")
    expect(localStorage.getItem(KEY)).toBe("accepted")
  })

  it("persists declined", () => {
    setConsentStatus("declined")
    expect(localStorage.getItem(KEY)).toBe("declined")
  })
})

describe("hasConsented", () => {
  it("returns false when nothing stored", () => {
    expect(hasConsented()).toBe(false)
  })

  it("returns true only when accepted", () => {
    setConsentStatus("accepted")
    expect(hasConsented()).toBe(true)
  })

  it("returns false when declined", () => {
    setConsentStatus("declined")
    expect(hasConsented()).toBe(false)
  })
})
