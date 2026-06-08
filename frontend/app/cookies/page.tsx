import Link from "next/link"
import { Metadata } from "next"

export const metadata: Metadata = {
  title: "Cookie Policy",
  description:
    "Girl's Girl cookie policy: what cookies we use, why, and how to control them. Covers authentication, analytics, and consent cookies.",
  alternates: { canonical: "/cookies" },
  openGraph: { title: "Cookie Policy — Girl's Girl", description: "What cookies we use and how to control them." },
}

const EFFECTIVE_DATE = "June 5, 2026"

export default function CookiesPage() {
  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-3xl mx-auto px-4 py-12 space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Cookie Policy</h1>
          <p className="text-sm text-muted-foreground mt-2">Effective date: {EFFECTIVE_DATE}</p>
        </div>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold">What Are Cookies?</h2>
          <p className="text-muted-foreground">
            Cookies are small text files stored in your browser. We use first-party cookies only —
            no advertising networks or cross-site tracking.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold">Cookies We Use</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-muted-foreground border-collapse">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-2 pr-4 font-medium text-foreground">Name</th>
                  <th className="text-left py-2 pr-4 font-medium text-foreground">Type</th>
                  <th className="text-left py-2 pr-4 font-medium text-foreground">Purpose</th>
                  <th className="text-left py-2 font-medium text-foreground">Duration</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                <tr>
                  <td className="py-2 pr-4 font-mono text-xs">sb-*-auth-token</td>
                  <td className="py-2 pr-4">Strictly necessary</td>
                  <td className="py-2 pr-4">Supabase authentication session</td>
                  <td className="py-2">Session / 1 hour</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 font-mono text-xs">gg_cookie_consent</td>
                  <td className="py-2 pr-4">Preference</td>
                  <td className="py-2 pr-4">Records your cookie consent choice</td>
                  <td className="py-2">1 year</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 font-mono text-xs">gg_anon_id</td>
                  <td className="py-2 pr-4">Analytics (opt-in)</td>
                  <td className="py-2 pr-4">Anonymous identifier for usage analytics</td>
                  <td className="py-2">Persistent (localStorage)</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold">Strictly Necessary Cookies</h2>
          <p className="text-muted-foreground">
            The Supabase auth token is required for you to log in and use the Platform. It cannot be
            disabled without preventing login.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold">Analytics Cookies</h2>
          <p className="text-muted-foreground">
            We use a first-party analytics event table (no Google Analytics, no Facebook Pixel) to
            understand how features are used and improve the product. Analytics are only written
            after you accept cookies. You can withdraw consent at any time by clearing your browser
            storage.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold">Your Choices</h2>
          <p className="text-muted-foreground">
            You can accept or decline non-essential cookies via the banner shown on your first visit.
            You may also clear cookies at any time in your browser settings. Clearing the auth cookie
            will sign you out.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold">Contact</h2>
          <p className="text-muted-foreground">
            Questions?{" "}
            <a href="mailto:zawulyana@gmail.com" className="text-primary underline">
              zawulyana@gmail.com
            </a>
          </p>
        </section>

        <div className="border-t border-border pt-6 text-sm text-muted-foreground flex gap-4 flex-wrap">
          <Link href="/terms" className="hover:text-foreground">Terms &amp; Conditions</Link>
          <Link href="/privacy" className="hover:text-foreground">Privacy Policy</Link>
          <Link href="/accessibility" className="hover:text-foreground">Accessibility</Link>
          <Link href="/" className="hover:text-foreground">← Home</Link>
        </div>
      </div>
    </div>
  )
}
