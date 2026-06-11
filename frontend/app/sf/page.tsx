import type { Metadata } from "next"
import { createClient } from "@/lib/supabase/server"
import { Navbar } from "@/components/navbar"
import { Breadcrumb } from "@/components/breadcrumb"
import { SiteFooter } from "@/components/site-footer"
import { ServicesPageClient } from "@/components/services/services-page-client"
import {
  SF_CITY,
  SF_MOCK_PROVIDERS,
  SF_FAQ,
  SF_SEO_PROSE,
  SF_INTERNAL_LINKS,
  SF_HOOD_BROWSE,
} from "@/lib/services-content"

// ─── Metadata ──────────────────────────────────────────────────────────────────

export const metadata: Metadata = {
  title: `Female Home-Service Pros in ${SF_CITY.name} | Vetted Women`,
  description: `Hire vetted, background-checked women pros in ${SF_CITY.name} — plumbing, electrical, IKEA assembly, cleaning, handywork and more. All pros are women, all jobs are insured.`,
  alternates: { canonical: `/${SF_CITY.slug}` },
  openGraph: {
    title: `Female Home-Service Pros in ${SF_CITY.name} — Girl's Girl`,
    description: `Vetted women pros for repairs, assembly, cleaning and more across ${SF_CITY.name}.`,
    type: "website",
  },
}

// ─── Page ──────────────────────────────────────────────────────────────────────

type PageProps = {
  searchParams: Promise<{ service?: string; hood?: string }>
}

export default async function SFServicesPage({ searchParams }: PageProps) {
  const [{ data: { user } }, params] = await Promise.all([
    createClient().then(sb => sb.auth.getUser()),
    searchParams,
  ])

  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "https://girlsgirl.vercel.app"

  const itemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `Female home-service pros in ${SF_CITY.name}`,
    numberOfItems: SF_MOCK_PROVIDERS.length,
    itemListElement: SF_MOCK_PROVIDERS.map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: `${p.name} — ${p.role} in ${p.neighborhoodLabel}`,
      url: `${base}/${SF_CITY.slug}`,
    })),
  }

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: SF_FAQ.map(item => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Structured data */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />

      <Navbar user={user} />

      <main className="flex-1">

        {/* ── Page header ───────────────────────────────────────────────── */}
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-6">
          <Breadcrumb items={[
            { label: SF_CITY.name, href: `/${SF_CITY.slug}` },
            { label: "Female home-service pros" },
          ]} />

          <div className="mt-6">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary mb-2">
              {SF_CITY.name}, {SF_CITY.state}
            </p>
            <h1 className="font-heading font-medium text-[clamp(28px,3.2vw,44px)] leading-[1.08] tracking-tight mb-3">
              Female home-service pros<br className="hidden sm:block" /> in {SF_CITY.name}
            </h1>
            <p className="text-muted-foreground text-lg max-w-[46em]">
              Every pro is a woman. Every pro is vetted, background-checked, and insured.
              Browse and book in minutes — no phone calls.
            </p>
          </div>
        </div>

        {/* ── Interactive filter bar + provider grid (client) ───────────── */}
        <ServicesPageClient initialService={params.service} initialHood={params.hood} />

        {/* ── Popular searches grid ─────────────────────────────────────── */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 border-t border-border">
          <h2 className="font-heading font-medium text-xl mb-5">Popular in {SF_CITY.name}</h2>
          <ul className="grid grid-cols-2 sm:grid-cols-3 gap-2 list-none p-0 m-0">
            {SF_INTERNAL_LINKS.map(link => (
              <li key={link.href}>
                <a
                  href={link.href}
                  className="block text-sm text-primary hover:underline py-1"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </section>

        {/* ── Browse by neighborhood ────────────────────────────────────── */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 border-t border-border">
          <h2 className="font-heading font-medium text-xl mb-5">Browse by neighborhood</h2>
          <div className="flex flex-wrap gap-2">
            {SF_HOOD_BROWSE.map(hood => (
              <a
                key={hood.slug}
                href={`/${SF_CITY.slug}?hood=${hood.slug}`}
                className="text-sm font-medium px-4 py-2 rounded-full bg-card border border-border hover:border-foreground transition-colors"
              >
                {hood.label}
              </a>
            ))}
          </div>
        </section>

        {/* ── SEO prose ────────────────────────────────────────────────── */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 border-t border-border">
          <div className="max-w-[72ch] space-y-6">
            {SF_SEO_PROSE.map((block, i) => (
              <div key={i}>
                {block.heading && (
                  <h2 className="font-heading font-medium text-lg mb-2">{block.heading}</h2>
                )}
                <p className="text-muted-foreground leading-relaxed">{block.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ── FAQ ──────────────────────────────────────────────────────── */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 border-t border-border">
          <h2 className="font-heading font-medium text-xl mb-6">
            Frequently asked questions
          </h2>
          <div className="max-w-[72ch] divide-y divide-border">
            {SF_FAQ.map(item => (
              <details
                key={item.question}
                className="group py-4 cursor-pointer list-none [&::-webkit-details-marker]:hidden"
              >
                <summary className="flex justify-between items-center gap-4 font-semibold text-[15px] select-none">
                  {item.question}
                  <span className="shrink-0 text-muted-foreground group-open:rotate-180 transition-transform duration-200">
                    ▾
                  </span>
                </summary>
                <p className="mt-3 text-muted-foreground leading-relaxed text-[15px]">
                  {item.answer}
                </p>
              </details>
            ))}
          </div>
        </section>

        {/* ── Footer ───────────────────────────────────────────────────── */}
        <SiteFooter />

      </main>
    </div>
  )
}
