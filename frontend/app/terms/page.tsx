import Link from "next/link"
import { Metadata } from "next"

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description:
    "Read the Terms & Conditions governing use of the Girl's Girl platform — eligibility, acceptable use, provider obligations, and your rights.",
  alternates: { canonical: "/terms" },
  openGraph: { title: "Terms & Conditions — Girl's Girl", description: "Platform terms governing membership and use." },
}

const EFFECTIVE_DATE = "June 5, 2026"

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-3xl mx-auto px-4 py-12 space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Terms &amp; Conditions</h1>
          <p className="text-sm text-muted-foreground mt-2">Effective date: {EFFECTIVE_DATE}</p>
        </div>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold">1. Acceptance</h2>
          <p className="text-muted-foreground">
            By creating an account on Girl&apos;s Girl (&ldquo;Platform&rdquo;) you agree to these Terms. If you
            do not agree, do not use the Platform.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold">2. Eligibility</h2>
          <p className="text-muted-foreground">
            The Platform is open to women aged 18 and over. By registering you confirm that you meet
            this requirement. We reserve the right to verify identity and refuse or remove accounts
            that do not comply.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold">3. User Accounts</h2>
          <p className="text-muted-foreground">
            You are responsible for maintaining the confidentiality of your login credentials and for
            all activity under your account. Notify us immediately at{" "}
            <a href="mailto:zawulyana@gmail.com" className="text-primary underline">
              zawulyana@gmail.com
            </a>{" "}
            if you suspect unauthorised access.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold">4. Acceptable Use</h2>
          <ul className="list-disc list-inside text-muted-foreground space-y-1">
            <li>Do not post false, misleading, or fraudulent requests or profiles.</li>
            <li>Do not harass, threaten, or discriminate against other users.</li>
            <li>Do not attempt to circumvent the Platform to avoid fees or community guidelines.</li>
            <li>Do not use the Platform for any illegal purpose.</li>
          </ul>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold">5. Provider Obligations</h2>
          <p className="text-muted-foreground">
            Providers represent that they have the skills, licences, and legal authority to perform
            the services they advertise. Providers are independent contractors, not employees of
            Girl&apos;s Girl. You are solely responsible for the quality and safety of services you deliver.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold">6. Payments (Pilot Phase)</h2>
          <p className="text-muted-foreground">
            During the closed pilot, payment between clients and providers happens off-platform
            (e.g. bank transfer, Venmo). Girl&apos;s Girl does not process or hold funds and is not a
            party to those transactions. This section will be updated when in-app payments are
            introduced.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold">7. Limitation of Liability</h2>
          <p className="text-muted-foreground">
            To the maximum extent permitted by applicable law, Girl&apos;s Girl is not liable for any
            indirect, incidental, or consequential damages arising from your use of the Platform or
            from services performed by providers. Our total aggregate liability shall not exceed
            USD $100.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold">8. Intellectual Property</h2>
          <p className="text-muted-foreground">
            Content you upload (requests, photos, verification videos) remains yours. You grant
            Girl&apos;s Girl a non-exclusive, royalty-free licence to store and display it for the
            purpose of operating the Platform. We will not sell your content to third parties.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold">9. Termination</h2>
          <p className="text-muted-foreground">
            We may suspend or terminate accounts that breach these Terms. You may delete your account
            at any time by contacting{" "}
            <a href="mailto:zawulyana@gmail.com" className="text-primary underline">
              zawulyana@gmail.com
            </a>
            .
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold">10. Governing Law</h2>
          <p className="text-muted-foreground">
            These Terms are governed by the laws of the State of Delaware, USA. Disputes shall be
            resolved by binding arbitration under the AAA rules, except where prohibited by law.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold">11. Changes</h2>
          <p className="text-muted-foreground">
            We may update these Terms. Material changes will be communicated by email or in-app
            notice at least 14 days before they take effect.
          </p>
        </section>

        <div className="border-t border-border pt-6 text-sm text-muted-foreground flex gap-4 flex-wrap">
          <Link href="/privacy" className="hover:text-foreground">Privacy Policy</Link>
          <Link href="/cookies" className="hover:text-foreground">Cookie Policy</Link>
          <Link href="/accessibility" className="hover:text-foreground">Accessibility</Link>
          <Link href="/" className="hover:text-foreground">← Home</Link>
        </div>
      </div>
    </div>
  )
}
