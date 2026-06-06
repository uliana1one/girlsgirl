import { afterEach, describe, expect, it, vi } from "vitest"
import { render, screen, fireEvent } from "@testing-library/react"
import { CookieConsentBanner } from "@/components/cookie-consent-banner"

const KEY = "gg_cookie_consent"

// Next.js Link needs a router context in unit tests — use a simple stub
vi.mock("next/link", () => ({
  default: ({ href, children, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => (
    <a href={href} {...props}>{children}</a>
  ),
}))

afterEach(() => {
  localStorage.removeItem(KEY)
  vi.restoreAllMocks()
})

describe("CookieConsentBanner", () => {
  it("renders the banner when no consent decision is stored", () => {
    render(<CookieConsentBanner />)
    expect(screen.getByRole("dialog", { name: /cookie consent/i })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: /accept/i })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: /decline/i })).toBeInTheDocument()
  })

  it("does not render when consent was already accepted", () => {
    localStorage.setItem(KEY, "accepted")
    render(<CookieConsentBanner />)
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
  })

  it("does not render when consent was already declined", () => {
    localStorage.setItem(KEY, "declined")
    render(<CookieConsentBanner />)
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
  })

  it("hides after accepting", () => {
    render(<CookieConsentBanner />)
    fireEvent.click(screen.getByRole("button", { name: /accept/i }))
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
    expect(localStorage.getItem(KEY)).toBe("accepted")
  })

  it("hides after declining", () => {
    render(<CookieConsentBanner />)
    fireEvent.click(screen.getByRole("button", { name: /decline/i }))
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
    expect(localStorage.getItem(KEY)).toBe("declined")
  })

  it("links to the cookie policy page", () => {
    render(<CookieConsentBanner />)
    const link = screen.getByRole("link", { name: /cookie policy/i })
    expect(link).toHaveAttribute("href", "/cookies")
  })
})
