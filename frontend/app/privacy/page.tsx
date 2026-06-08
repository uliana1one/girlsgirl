import Link from "next/link"
import { Metadata } from "next"

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How Girl's Girl collects, uses, and protects your personal data. Covers data processors, retention periods, and your rights under GDPR and CCPA.",
  alternates: { canonical: "/privacy" },
  openGraph: { title: "Privacy Policy — Girl's Girl", description: "How we handle and protect your personal data." },
}

const EFFECTIVE_DATE = "June 5, 2026"

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-3xl mx-auto px-4 py-12 space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Privacy Policy</h1>
          <p className="text-sm text-muted-foreground mt-2">Effective date: {EFFECTIVE_DATE}</p>
        </div>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold">1. Who We Are</h2>
          <p className="text-muted-foreground">
            Girl&apos;s Girl (&ldquo;we&rdquo;, &ldquo;us&rdquo;) operates a women-only service marketplace
            at girlsgirl.app. Questions about this policy:{" "}
            <a href="mailto:zawulyana@gmail.com" className="text-primary underline">
             zawulyana@gmail.com
            </a>
            .
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold">2. Data We Collect</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-muted-foreground border-collapse">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-2 pr-4 font-medium text-foreground">Category</th>
                  <th className="text-left py-2 pr-4 font-medium text-foreground">Examples</th>
                  <th className="text-left py-2 font-medium text-foreground">Purpose</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                <tr>
                  <td className="py-2 pr-4">Account data</td>
                  <td className="py-2 pr-4">Email, full name, password hash</td>
                  <td className="py-2">Identity &amp; authentication</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4">Profile data</td>
                  <td className="py-2 pr-4">Skills, city, provider description</td>
                  <td className="py-2">Matching &amp; discovery</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4">Verification video</td>
                  <td className="py-2 pr-4">Short video clip</td>
                  <td className="py-2">Identity verification (admin reviewed)</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4">Request data</td>
                  <td className="py-2 pr-4">Title, description, photos, city, budget</td>
                  <td className="py-2">Matching with providers</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4">Usage data</td>
                  <td className="py-2 pr-4">Page views, feature events, anonymous ID</td>
                  <td className="py-2">Product analytics &amp; improvement</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4">Cookies</td>
                  <td className="py-2 pr-4">Session token, consent flag</td>
                  <td className="py-2">Session management &amp; consent</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold">3. How We Use Your Data</h2>
          <ul className="list-disc list-inside text-muted-foreground space-y-1">
            <li>Operate and improve the Platform.</li>
            <li>Match client requests with suitable providers.</li>
            <li>Send transactional emails (match notifications, account events).</li>
            <li>Detect fraud and enforce our Terms &amp; Conditions.</li>
          </ul>
          <p className="text-muted-foreground">
            We do not sell or rent your personal data to third parties.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold">4. Data Processors</h2>
          <ul className="list-disc list-inside text-muted-foreground space-y-1">
            <li>
              <strong className="text-foreground">Supabase</strong> — database, auth, and file
              storage (EU–US Data Privacy Framework participant).
            </li>
            <li>
              <strong className="text-foreground">Vercel</strong> — hosting and edge CDN.
            </li>
            <li>
              <strong className="text-foreground">Resend / Gmail SMTP</strong> — transactional
              email.
            </li>
          </ul>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold">5. Retention</h2>
          <ul className="list-disc list-inside text-muted-foreground space-y-1">
            <li>Account data: retained while your account is active and for 30 days after deletion.</li>
            <li>Verification videos: deleted within 90 days of verification decision.</li>
            <li>Analytics events: aggregated and anonymised after 12 months.</li>
          </ul>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold">6. Your Rights</h2>
          <p className="text-muted-foreground">
            You may request access, correction, deletion, or portability of your personal data at
            any time by emailing{" "}
            <a href="mailto:zawulyana@gmail.com" className="text-primary underline">
              zawulyana@gmail.com
            </a>
            . We will respond within 30 days.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold">7. Children</h2>
          <p className="text-muted-foreground">
            The Platform is not directed at anyone under 18. We do not knowingly collect data from
            minors.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold">8. Changes</h2>
          <p className="text-muted-foreground">
            We will notify you of material changes by email at least 14 days before they take
            effect.
          </p>
        </section>

        <div className="border-t border-border pt-6 text-sm text-muted-foreground flex gap-4 flex-wrap">
          <Link href="/terms" className="hover:text-foreground">Terms &amp; Conditions</Link>
          <Link href="/cookies" className="hover:text-foreground">Cookie Policy</Link>
          <Link href="/accessibility" className="hover:text-foreground">Accessibility</Link>
          <Link href="/" className="hover:text-foreground">← Home</Link>
        </div>
      </div>
    </div>
  )
}
