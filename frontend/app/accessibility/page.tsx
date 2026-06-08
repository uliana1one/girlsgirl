import Link from "next/link"
import { Metadata } from "next"

export const metadata: Metadata = {
  title: "Accessibility",
  description:
    "Girl's Girl accessibility statement: our WCAG 2.1 AA commitment, what we've done, known limitations, and how to report an issue.",
  alternates: { canonical: "/accessibility" },
  openGraph: { title: "Accessibility — Girl's Girl", description: "Our WCAG 2.1 AA accessibility commitment." },
}

const REVIEW_DATE = "June 5, 2026"

export default function AccessibilityPage() {
  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-3xl mx-auto px-4 py-12 space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Accessibility Statement</h1>
          <p className="text-sm text-muted-foreground mt-2">Last reviewed: {REVIEW_DATE}</p>
        </div>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold">Our Commitment</h2>
          <p className="text-muted-foreground">
            Girl&apos;s Girl is committed to making this Platform accessible to everyone. We aim to
            conform to the Web Content Accessibility Guidelines (WCAG) 2.1 Level AA.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold">What We&apos;ve Done</h2>
          <ul className="list-disc list-inside text-muted-foreground space-y-1">
            <li>All forms are keyboard-navigable and use associated labels.</li>
            <li>Error messages are announced to screen readers via <code>aria-live</code> regions.</li>
            <li>Interactive elements have accessible names (ARIA labels where needed).</li>
            <li>Colour contrast meets AA ratios for body text and UI controls.</li>
            <li>The page language is set to English (<code>lang=&quot;en&quot;</code>).</li>
            <li>Focus is managed programmatically when multi-step flows advance.</li>
          </ul>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold">Known Limitations</h2>
          <ul className="list-disc list-inside text-muted-foreground space-y-1">
            <li>
              The video verification flow requires a working camera. We do not currently offer an
              alternative verification path.
            </li>
            <li>
              Admin console pages are not yet audited for WCAG 2.1 AA (admin-only feature, lower
              risk).
            </li>
          </ul>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold">Feedback</h2>
          <p className="text-muted-foreground">
            If you encounter an accessibility barrier, please email{" "}
            <a href="mailto:zawulyana@gmail.com" className="text-primary underline">
              zawulyana@gmail.com
            </a>
            . We aim to respond within 5 business days and resolve confirmed issues as a priority.
          </p>
        </section>

        <div className="border-t border-border pt-6 text-sm text-muted-foreground flex gap-4 flex-wrap">
          <Link href="/terms" className="hover:text-foreground">Terms &amp; Conditions</Link>
          <Link href="/privacy" className="hover:text-foreground">Privacy Policy</Link>
          <Link href="/cookies" className="hover:text-foreground">Cookie Policy</Link>
          <Link href="/" className="hover:text-foreground">← Home</Link>
        </div>
      </div>
    </div>
  )
}
