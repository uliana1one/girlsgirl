import type { Metadata } from "next"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { createClient } from "@/lib/supabase/server"
import { Navbar } from "@/components/navbar"
import { FeedbackWidget } from "@/components/feedback-widget"
import { TrackOnMount } from "@/components/track-on-mount"
import { LANDING_VIEW } from "@/lib/analytics-events"
import { ArrowRight, Check, ShieldCheck, Sparkles } from "lucide-react"
import {
  STATS, SERVICES, HOW_STEPS, SAFETY_CHECKS, SAFETY_CARD_ROWS,
  PRO_PERKS, PROVIDER_CARDS, FOOTER_LINKS, TRUST_BADGES,
} from "@/lib/landing-content"

// ─── Metadata ──────────────────────────────────────────────────────────────────

export const metadata: Metadata = {
  title: "Girl's Girl — Hire Trusted Female Professionals",
  description:
    "Connect with verified female professionals for cleaning, plumbing, electrical work, carpentry, and more. A safe, women-only marketplace built on trust.",
  openGraph: {
    title: "Girl's Girl — Hire Trusted Female Professionals",
    description:
      "Connect with verified female professionals for cleaning, plumbing, electrical work, carpentry, and more. A safe, women-only marketplace built on trust.",
    url: "/",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Girl's Girl — Hire Trusted Female Professionals",
    description:
      "Connect with verified female professionals for cleaning, plumbing, electrical work, carpentry, and more.",
  },
  alternates: { canonical: "/" },
}

// ─── Structured data ───────────────────────────────────────────────────────────

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      name: "Girl's Girl",
      url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://girlsgirl.vercel.app",
      potentialAction: {
        "@type": "SearchAction",
        target: {
          "@type": "EntryPoint",
          urlTemplate: `${process.env.NEXT_PUBLIC_SITE_URL ?? "https://girlsgirl.vercel.app"}/browse?q={search_term_string}`,
        },
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@type": "Organization",
      name: "Girl's Girl",
      url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://girlsgirl.vercel.app",
      description: "A safe, verified women-only services marketplace connecting clients with trusted female professionals.",
      foundingDate: "2026",
    },
    {
      "@type": "Service",
      name: "Girl's Girl Services Marketplace",
      provider: { "@type": "Organization", name: "Girl's Girl" },
      description: "Book verified female professionals for home services, trades, professional services, and more.",
      areaServed: "US",
      serviceType: SERVICES.map(s => s.label),
    },
  ],
}

// ─── Service icon color cycling (clay → plum → sage, repeating) ───────────────

const SERVICE_ICON_COLORS = [
  "bg-[var(--clay-tint)] text-[var(--clay-deep)]",
  "bg-[var(--plum-tint)] text-[var(--plum)]",
  "bg-[var(--sage-tint)] text-[var(--sage)]",
] as const

// ─── Page ──────────────────────────────────────────────────────────────────────

export default async function Home() {
  const supabase = await createClient()
  const [{ data: { user } }, { data: contentRows }] = await Promise.all([
    supabase.auth.getUser(),
    supabase.from("site_content").select("key, value"),
  ])
  // Supabase-editable copy — fallbacks defined inline below
  const c = Object.fromEntries(
    ((contentRows ?? []) as { key: string; value: string }[]).map(r => [r.key, r.value])
  )

  return (
    <div className="relative min-h-screen flex flex-col">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <TrackOnMount event={LANDING_VIEW} />
      <Navbar user={user} />

      <main className="flex-1">

        {/* ── Hero ─────────────────────────────────────────────────────────── */}
        <section className="relative overflow-hidden py-[74px] sm:py-[90px] px-4">
          {/* Blob gradients */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
            <div className="absolute w-[520px] h-[520px] rounded-full bg-[var(--clay-tint)] -top-40 -right-24 blur-[60px] opacity-50" />
            <div className="absolute w-[440px] h-[440px] rounded-full bg-[var(--plum-tint)] -bottom-52 -left-36 blur-[60px] opacity-60" />
            <div className="absolute w-[300px] h-[300px] rounded-full bg-[var(--sage-tint)] top-40 left-[42%] blur-[60px] opacity-50" />
          </div>

          <div className="relative z-10 max-w-6xl mx-auto">
            <div className="grid md:grid-cols-[1.06fr_0.94fr] gap-12 items-center">

              {/* Left: copy */}
              <div>
                <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-primary mb-5">
                  <Sparkles className="h-3.5 w-3.5" />
                  {c.hero_badge ?? "Women Supporting Women"}
                </div>
                <h1 className="font-heading font-medium text-[clamp(40px,5.6vw,70px)] leading-[1.02] tracking-tight mb-5">
                  {c.hero_title ?? (
                    <>Get Things Done with a <em className="text-primary">Girl&apos;s Girl</em></>
                  )}
                </h1>
                <p className="text-lg sm:text-xl text-muted-foreground mb-8 leading-relaxed max-w-[30em]">
                  {c.hero_subtitle ?? "A safe, women-only platform where you can request help with tasks or offer your professional services. Verified members only, because we look out for each other."}
                </p>
                <div className="flex flex-col sm:flex-row gap-3">
                  {user ? (
                    <Link href="/dashboard">
                      <Button size="lg" className="rounded-full text-[15px] px-7 font-semibold">
                        Go to Dashboard <ArrowRight className="ml-2 h-4 w-4" />
                      </Button>
                    </Link>
                  ) : (
                    <>
                      <Link href="/auth/sign-up">
                        <Button size="lg" className="rounded-full text-[15px] px-7 font-semibold">
                          Join the Community <ArrowRight className="ml-2 h-4 w-4" />
                        </Button>
                      </Link>
                      <Link href="#providers">
                        <Button size="lg" variant="outline" className="rounded-full text-[15px] px-7">
                          I&apos;m a provider
                        </Button>
                      </Link>
                    </>
                  )}
                </div>
                <div className="flex flex-wrap gap-5 mt-8 text-sm text-muted-foreground font-medium">
                  {TRUST_BADGES.map(badge => (
                    <span key={badge} className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-[var(--sage)]" strokeWidth={2.5} />
                      {badge}
                    </span>
                  ))}
                </div>
              </div>

              {/* Right: provider card stack */}
              <div className="relative h-[420px] hidden md:block" aria-hidden="true">
                <div className="absolute z-10 -top-2 left-[6%] bg-[var(--ink)] text-[var(--bone)] text-xs font-semibold px-3 py-2 rounded-full flex items-center gap-2 shadow-xl">
                  <ShieldCheck className="h-3.5 w-3.5" /> Every pro verified
                </div>
                <div className="absolute z-10 bottom-16 -left-2 bg-[var(--plum)] text-[var(--cream)] text-xs font-semibold px-3 py-2 rounded-full shadow-xl">
                  ★ 4.9 average
                </div>

                {PROVIDER_CARDS.map((card, i) => {
                  const positions = [
                    "top-2 right-0 rotate-[3deg] z-[3]",
                    "top-36 left-0 -rotate-[4deg] z-[2]",
                    "bottom-0 right-6 rotate-[2deg] z-[1]",
                  ] as const
                  return (
                    <div key={card.name} className={`absolute w-[300px] bg-card border border-border rounded-[20px] p-[18px] shadow-2xl ${positions[i]}`}>
                      <div className="flex items-center gap-3">
                        <span
                          className="w-11 h-11 rounded-full flex items-center justify-center text-white font-bold text-lg shrink-0"
                          style={{ background: `var(${card.colorVar})` }}
                        >
                          {card.initial}
                        </span>
                        <div>
                          <h4 className="font-semibold text-base leading-tight flex items-center gap-1.5">
                            {card.name}
                            <span className="text-[11px] text-[var(--sage)] font-semibold flex items-center gap-1">
                              <Check className="h-3 w-3" strokeWidth={2.6} /> Verified
                            </span>
                          </h4>
                          <p className="text-xs text-muted-foreground">{card.role} · {card.location}</p>
                        </div>
                      </div>
                      <div className="mt-3 text-[var(--clay)] text-sm flex items-center gap-2">
                        {card.rating}
                        <span className="text-muted-foreground text-xs font-medium">{card.meta}</span>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </section>

        {/* ── Stats strip ──────────────────────────────────────────────────── */}
        <section className="px-4 pb-20" aria-label="Platform statistics">
          <div className="max-w-6xl mx-auto">
            <dl className="bg-[var(--ink)] text-[var(--bone)] rounded-3xl px-8 py-10 grid grid-cols-2 sm:grid-cols-4 gap-6 shadow-2xl">
              {STATS.map((stat, i) => (
                <div key={stat.n} className={i > 0 ? "sm:border-l border-[var(--bone)]/15 sm:pl-6" : ""}>
                  <dt className="font-heading text-[40px] font-medium text-[var(--clay-tint)] leading-none">{stat.n}</dt>
                  <dd className="text-sm mt-2 max-w-[15em]" style={{ color: "#d9cdbf" }}>{stat.l}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* ── Services ─────────────────────────────────────────────────────── */}
        <section id="services" className="py-20 px-4">
          <div className="max-w-6xl mx-auto">
            <p className="text-center text-xs font-semibold uppercase tracking-[0.22em] text-primary mb-4">What we help with</p>
            <h2 className="font-heading font-medium text-center text-[clamp(30px,3.7vw,46px)] leading-[1.06] tracking-tight">
              Every job around the home
            </h2>
            <p className="text-center text-muted-foreground text-lg max-w-[34em] mx-auto mt-4 mb-12">
              From the urgent leak to the flat-pack box that&apos;s been sitting in the hallway for a month.
            </p>
            <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 list-none p-0 m-0">
              {SERVICES.map((svc, i) => {
                const Icon = svc.icon
                return (
                  <li key={svc.id} className="bg-card border border-border rounded-[18px] p-6 hover:-translate-y-1 transition-transform duration-200">
                    <div className={`w-11 h-11 rounded-xl flex items-center justify-center mb-4 ${SERVICE_ICON_COLORS[i % 3]}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="text-lg font-semibold mb-1">{svc.label}</h3>
                    <p className="text-sm text-muted-foreground">{svc.description}</p>
                  </li>
                )
              })}
            </ul>
          </div>
        </section>

        {/* ── How it works ─────────────────────────────────────────────────── */}
        <section id="how" className="py-20 px-4 bg-card">
          <div className="max-w-6xl mx-auto">
            <p className="text-center text-xs font-semibold uppercase tracking-[0.22em] text-primary mb-4">How it works</p>
            <h2 className="font-heading font-medium text-center text-[clamp(30px,3.7vw,46px)] leading-[1.06] tracking-tight">
              Booked in three steps
            </h2>
            <ol className="grid sm:grid-cols-3 gap-6 mt-12 list-none p-0 m-0">
              {HOW_STEPS.map(step => (
                <li key={step.num} className="pt-4">
                  <div className="w-9 h-9 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-heading text-sm font-semibold mb-4">
                    {step.num}
                  </div>
                  <h3 className="text-xl font-semibold mb-2">{step.title}</h3>
                  <p className="text-muted-foreground text-[15.5px] leading-relaxed">{step.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ── Why — quote ──────────────────────────────────────────────────── */}
        <section className="py-20 px-4" aria-label="Our mission">
          <div className="max-w-6xl mx-auto">
            <div className="bg-[var(--plum)] text-[var(--cream)] rounded-[30px] py-16 px-[8%] text-center relative overflow-hidden">
              <span className="absolute font-heading text-[240px] opacity-[0.12] leading-none -top-10 left-6 select-none pointer-events-none" aria-hidden="true">
                &ldquo;
              </span>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--plum-tint)] mb-4">
                Why women for women
              </p>
              <blockquote className="font-heading font-normal italic text-[clamp(24px,3.2vw,38px)] leading-[1.22] tracking-tight max-w-[18em] mx-auto">
                You shouldn&apos;t have to text a friend to sit with you while a stranger fixes your sink.
              </blockquote>
              <p className="max-w-[30em] mx-auto mt-6 text-[var(--plum-tint)] text-[17px] leading-relaxed">
                In most homes a woman is the one who books the pro and opens the door. Girl&apos;s Girl is built around that — comfort, respect, and no second-guessing who&apos;s in your space.
              </p>
            </div>
          </div>
        </section>

        {/* ── Safety ───────────────────────────────────────────────────────── */}
        <section id="safety" className="py-20 px-4">
          <div className="max-w-6xl mx-auto">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary mb-3">Trust, built in</p>
                <h2 className="font-heading font-medium text-[clamp(28px,3.4vw,42px)] leading-[1.07] tracking-tight">
                  Every woman is verified before she can post or apply
                </h2>
                <ul className="grid gap-3 mt-6 list-none p-0 m-0">
                  {SAFETY_CHECKS.map(check => (
                    <li key={check.title} className="flex gap-3 items-start">
                      <span className="w-6 h-6 rounded-lg bg-[var(--sage-tint)] text-[var(--sage)] flex items-center justify-center shrink-0 mt-0.5">
                        <Check className="h-3.5 w-3.5" strokeWidth={2.6} />
                      </span>
                      <span className="text-[15px] text-muted-foreground">
                        <strong className="text-foreground font-semibold">{check.title}</strong> — {check.body}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-card border border-border rounded-2xl p-7 shadow-lg">
                {SAFETY_CARD_ROWS.map((row, i) => (
                  <div
                    key={row.label}
                    className={`flex justify-between items-center py-3 ${i < SAFETY_CARD_ROWS.length - 1 ? "border-b border-dashed border-border" : ""}`}
                  >
                    <span className="text-muted-foreground">{row.label}</span>
                    <span className="text-xs font-semibold text-[var(--sage)] bg-[var(--sage-tint)] px-3 py-1 rounded-full">
                      {row.status}
                    </span>
                  </div>
                ))}
                <div className="flex justify-between items-center pt-4 mt-2 border-t border-border">
                  <span className="font-semibold">Girl&apos;s Girl trust score</span>
                  <span className="font-heading text-2xl text-[var(--clay-deep)]">A+</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── For providers ────────────────────────────────────────────────── */}
        <section id="providers" className="py-20 px-4">
          <div className="max-w-6xl mx-auto">
            <div
              className="rounded-[30px] py-14 px-[7%] grid lg:grid-cols-[1.1fr_0.9fr] gap-10 items-center shadow-2xl"
              style={{ background: "var(--clay)", color: "var(--cream)" }}
            >
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.22em] mb-3" style={{ color: "var(--clay-tint)" }}>
                  For tradeswomen
                </p>
                <h2 className="font-heading font-medium text-[clamp(28px,3.4vw,42px)] leading-[1.07] tracking-tight mb-4">
                  Your skills. Your schedule. Clients who want <em>you</em>.
                </h2>
                <p className="text-[17px] leading-relaxed max-w-[26em]" style={{ color: "var(--clay-tint)" }}>
                  We bring steady demand from women who specifically want a woman pro — spend less time finding clients and more time on the job.
                </p>
              </div>
              <div>
                <ul className="grid gap-3 mb-6 list-none p-0 m-0">
                  {PRO_PERKS.map(perk => (
                    <li key={perk} className="flex gap-3 items-center text-[15.5px]">
                      <span className="w-2 h-2 rounded-full shrink-0" style={{ background: "var(--cream)" }} aria-hidden="true" />
                      {perk}
                    </li>
                  ))}
                </ul>
                <Link href="/auth/sign-up">
                  <Button
                    variant="outline"
                    className="rounded-full px-6 font-semibold"
                    style={{ borderColor: "var(--cream)", color: "var(--ink)", background: "var(--cream)" }}
                  >
                    Apply as a provider →
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* ── CTA ──────────────────────────────────────────────────────────── */}
        <section className="py-20 px-4">
          <div className="max-w-6xl mx-auto">
            <div className="bg-card border border-border rounded-[30px] py-14 px-[7%] text-center shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary mb-3">
                Join the community
              </p>
              <h2 className="font-heading font-medium text-[clamp(28px,3.4vw,42px)] leading-[1.07] tracking-tight mb-4">
                {c.cta_title ?? "Ready to Join?"}
              </h2>
              <p className="text-muted-foreground text-lg max-w-[34em] mx-auto mb-8">
                {c.cta_body ?? "Be part of a community that's got your back. Whether you need help or want to help, we're stronger together."}
              </p>
              {user ? (
                <Link href="/dashboard">
                  <Button size="lg" className="rounded-full text-[15px] px-8 font-semibold">
                    Go to Dashboard <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              ) : (
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <Link href="/auth/sign-up">
                    <Button size="lg" className="rounded-full text-[15px] px-8 font-semibold">
                      Get Started Today <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>
                  <Link href="/auth/login">
                    <Button size="lg" variant="outline" className="rounded-full text-[15px] px-8">
                      I Already Have an Account
                    </Button>
                  </Link>
                </div>
              )}
              <p className="text-xs text-muted-foreground mt-6">No spam. Women only.</p>
            </div>
          </div>
        </section>

        {/* ── Rich footer ──────────────────────────────────────────────────── */}
        <div className="py-16 px-4 border-t border-border">
          <div className="max-w-6xl mx-auto">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 mb-12">

              <div className="col-span-2 lg:col-span-1">
                <Link href="/" className="font-heading font-semibold text-2xl tracking-tight flex items-center gap-2.5 mb-3">
                  <span className="w-7 h-7 rounded-full bg-gradient-to-br from-primary to-accent shrink-0" />
                  Girl&apos;s Girl
                </Link>
                <p className="text-muted-foreground text-sm leading-relaxed max-w-[24em]">
                  Home help, handled by women. Verified, trusted, booked in minutes.
                </p>
              </div>

              <nav aria-label="Service links">
                <h5 className="text-xs uppercase tracking-[0.12em] text-muted-foreground font-semibold mb-4">Services</h5>
                {FOOTER_LINKS.services.map(link => (
                  <a key={link.label} href={link.href} className="block text-sm text-muted-foreground hover:text-foreground transition-colors py-1">
                    {link.label}
                  </a>
                ))}
              </nav>

              <nav aria-label="Platform links">
                <h5 className="text-xs uppercase tracking-[0.12em] text-muted-foreground font-semibold mb-4">Platform</h5>
                {FOOTER_LINKS.platform.map(link => (
                  <Link key={link.label} href={link.href} className="block text-sm text-muted-foreground hover:text-foreground transition-colors py-1">
                    {link.label}
                  </Link>
                ))}
              </nav>

              <nav aria-label="Legal links">
                <h5 className="text-xs uppercase tracking-[0.12em] text-muted-foreground font-semibold mb-4">Legal</h5>
                {FOOTER_LINKS.legal.map(link => (
                  <Link key={link.label} href={link.href} className="block text-sm text-muted-foreground hover:text-foreground transition-colors py-1">
                    {link.label}
                  </Link>
                ))}
              </nav>
            </div>

            <div className="flex flex-wrap justify-between items-center pt-6 border-t border-border gap-3 text-xs text-muted-foreground">
              <span>
                © 2026 Girl&apos;s Girl · Women Supporting Women ·{" "}
                <a href="mailto:zawulyana@gmail.com" className="hover:text-foreground transition-colors">zawulyana@gmail.com</a>
              </span>
              <span className="bg-[var(--plum-tint)] text-[var(--plum)] font-semibold px-3 py-1 rounded-full">Beta</span>
            </div>
          </div>
        </div>

      </main>

      <FeedbackWidget />
    </div>
  )
}
