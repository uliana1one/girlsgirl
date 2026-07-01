import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";
import { NavbarWrapper } from "@/components/navbar-wrapper";
import { FeedbackWidget } from "@/components/feedback-widget";
import { TrackOnMount } from "@/components/track-on-mount";
import { LANDING_VIEW } from "@/lib/analytics-events";
import { ArrowRight, Check, ShieldCheck, Sparkles } from "lucide-react";
import { getLandingContent } from "@/lib/cms/landing";
import { SiteFooter } from "@/components/site-footer";
import { WaitlistForm } from "@/components/waitlist-form";

// ─── Metadata ──────────────────────────────────────────────────────────────────

const DEFAULT_OG_IMAGE = "/gg_og.png";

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
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: "Girl's Girl — Hire Trusted Female Professionals",
    description:
      "Connect with verified female professionals for cleaning, plumbing, electrical work, carpentry, and more.",
    images: [DEFAULT_OG_IMAGE],
  },
  alternates: { canonical: "/" },
};

// ─── Structured data ───────────────────────────────────────────────────────────

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Place",
      "@id": "https://www.girlsgirlhq.com/#service-area",
      name: "San Francisco and nearby Bay Area communities",
      containsPlace: [
        { "@type": "City", name: "San Francisco" },
        { "@type": "City", name: "Sausalito" },
        { "@type": "City", name: "Mill Valley" },
        { "@type": "City", name: "Tiburon" },
        { "@type": "City", name: "Larkspur" },
        { "@type": "City", name: "San Rafael" },
        { "@type": "City", name: "Daly City" },
        { "@type": "City", name: "South San Francisco" },
        { "@type": "City", name: "Pacifica" },
        { "@type": "City", name: "San Bruno" },
        { "@type": "City", name: "Millbrae" },
        { "@type": "City", name: "Burlingame" },
        { "@type": "City", name: "San Mateo" },
        { "@type": "City", name: "Oakland" },
        { "@type": "City", name: "Berkeley" },
        { "@type": "City", name: "Emeryville" },
        { "@type": "City", name: "Alameda" },
        { "@type": "City", name: "Albany" },
      ],
    },
    {
      "@type": "Organization",
      "@id": "https://www.girlsgirlhq.com/#organization",
      name: "Girl’s Girl",
      url: "https://www.girlsgirlhq.com/",
      logo: {
        "@type": "ImageObject",
        url: "https://www.girlsgirlhq.com/assets/logo.png",
      },
      image: "https://www.girlsgirlhq.com/gg_og.png",
      description:
        "Women-for-women home services marketplace serving San Francisco and nearby Bay Area communities.",
      slogan: "The girl’s girl of home services",
      email: "hello@girlsgirlhq.com",
      foundingDate: "2026",
      knowsAbout: [
        "Plumbing",
        "Electrical work",
        "Handywork and small home repairs",
        "Furniture and IKEA assembly",
        "House cleaning",
        "Moving help",
      ],
      areaServed: { "@id": "https://www.girlsgirlhq.com/#service-area" },
      contactPoint: {
        "@type": "ContactPoint",
        email: "hello@girlsgirlhq.com",
        contactType: "customer support",
        availableLanguage: "English",
      },
    },
    {
      "@type": "WebSite",
      "@id": "https://www.girlsgirlhq.com/#website",
      name: "Girl’s Girl",
      url: "https://www.girlsgirlhq.com/",
      publisher: { "@id": "https://www.girlsgirlhq.com/#organization" },
      inLanguage: "en-US",
    },
    {
      "@type": "WebPage",
      "@id": "https://www.girlsgirlhq.com/#webpage",
      url: "https://www.girlsgirlhq.com/",
      name: "Girl’s Girl | Hire trusted female professionals",
      description:
        "Connect with verified female professionals for cleaning, plumbing, electrical work, carpentry, and more. A safe, women-for-women marketplace built on trust.",
      isPartOf: { "@id": "https://www.girlsgirlhq.com/#website" },
      about: { "@id": "https://www.girlsgirlhq.com/#organization" },
      inLanguage: "en-US",
      datePublished: "2026-06-25",
      dateModified: "2026-06-30",
    },
    {
      "@type": "Service",
      "@id": "https://www.girlsgirlhq.com/#service",
      name: "Girl’s Girl home services",
      serviceType: "Women-for-women home services",
      provider: { "@id": "https://www.girlsgirlhq.com/#organization" },
      areaServed: { "@id": "https://www.girlsgirlhq.com/#service-area" },
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Home services",
        itemListElement: [
          {
            "@type": "Offer",
            itemOffered: { "@type": "Service", name: "Female plumbers" },
          },
          {
            "@type": "Offer",
            itemOffered: { "@type": "Service", name: "Women electricians" },
          },
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "Handywoman and small home repairs",
            },
          },
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "Furniture and IKEA assembly",
            },
          },
          {
            "@type": "Offer",
            itemOffered: { "@type": "Service", name: "House cleaning" },
          },
          {
            "@type": "Offer",
            itemOffered: { "@type": "Service", name: "Moving help" },
          },
        ],
      },
    },
  ],
};

// ─── Service icon color cycling (clay → plum → sage, repeating) ───────────────

const SERVICE_ICON_COLORS = [
  "bg-[var(--clay-tint)] text-[var(--clay-deep)]",
  "bg-[var(--plum-tint)] text-[var(--plum)]",
  "bg-[var(--sage-tint)] text-[var(--sage)]",
] as const;

// ─── Page ──────────────────────────────────────────────────────────────────────

export default async function Home() {
  const supabase = await createClient();
  const [
    {
      data: { user },
    },
    landing,
  ] = await Promise.all([supabase.auth.getUser(), getLandingContent()]);

  const {
    heroBadge,
    heroTitle,
    heroSubtitle,
    ctaTitle,
    ctaBody,
    trustBadges,
    stats,
    services,
    howSteps,
    safetyChecks,
    safetyCardRows,
    proPerks,
    providerCards,
  } = landing;

  return (
    <div className="relative min-h-screen flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <TrackOnMount event={LANDING_VIEW} />
      <NavbarWrapper user={user} />

      <main className="flex-1">
        {/* ── Hero ─────────────────────────────────────────────────────────── */}
        <section className="relative overflow-hidden py-[74px] sm:py-[90px] px-4">
          {/* Blob gradients */}
          <div
            className="absolute inset-0 pointer-events-none overflow-hidden"
            aria-hidden="true"
          >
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
                  {heroBadge}
                </div>
                <h1 className="font-heading font-medium text-[clamp(40px,5.6vw,70px)] leading-[1.02] tracking-tight mb-5">
                  {heroTitle.includes("Girl") ? (
                    heroTitle
                  ) : (
                    <>
                      Get Things Done with a{" "}
                      <em className="text-primary">Girl&apos;s Girl</em>
                    </>
                  )}
                </h1>
                <p className="text-lg sm:text-xl text-muted-foreground mb-8 leading-relaxed max-w-[30em]">
                  {heroSubtitle}
                </p>
                <div className="flex flex-col sm:flex-row gap-3">
                  {user ? (
                    <Link href="/dashboard">
                      <Button
                        size="lg"
                        className="rounded-full text-[15px] px-7 font-semibold"
                      >
                        Go to Dashboard <ArrowRight className="ml-2 h-4 w-4" />
                      </Button>
                    </Link>
                  ) : (
                    <>
                      <Link href="#waitlist">
                        <Button
                          size="lg"
                          className="rounded-full text-[15px] px-7 font-semibold"
                        >
                          Join the Waitlist{" "}
                          <ArrowRight className="ml-2 h-4 w-4" />
                        </Button>
                      </Link>
                      <Link href="#waitlist">
                        <Button
                          size="lg"
                          variant="outline"
                          className="rounded-full text-[15px] px-7"
                        >
                          I&apos;m a provider
                        </Button>
                      </Link>
                    </>
                  )}
                </div>
                <div className="flex flex-wrap gap-5 mt-8 text-sm text-muted-foreground font-medium">
                  {trustBadges.map((badge) => (
                    <span key={badge} className="flex items-center gap-2">
                      <Check
                        className="h-4 w-4 text-[var(--sage)]"
                        strokeWidth={2.5}
                      />
                      {badge}
                    </span>
                  ))}
                </div>
              </div>

              {/* Right: provider card stack */}
              <div
                className="relative h-[420px] hidden md:block"
                aria-hidden="true"
              >
                <div className="absolute z-10 -top-2 left-[6%] bg-[var(--ink)] text-[var(--bone)] text-xs font-semibold px-3 py-2 rounded-full flex items-center gap-2 shadow-xl">
                  <ShieldCheck className="h-3.5 w-3.5" /> Every pro verified
                </div>
                <div className="absolute z-10 bottom-16 -left-2 bg-[var(--plum)] text-[var(--cream)] text-xs font-semibold px-3 py-2 rounded-full shadow-xl">
                  ★ 4.9 average
                </div>

                {providerCards.map((card, i) => {
                  const positions = [
                    "top-2 right-0 rotate-[3deg] z-[3]",
                    "top-36 left-0 -rotate-[4deg] z-[2]",
                    "bottom-0 right-6 rotate-[2deg] z-[1]",
                  ] as const;
                  return (
                    <div
                      key={card.name}
                      className={`absolute w-[300px] bg-card border border-border rounded-[20px] p-[18px] shadow-2xl ${positions[i]}`}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className="w-11 h-11 rounded-full flex items-center justify-center text-white font-bold text-lg shrink-0"
                          style={{ background: `var(${card.colorVar})` }}
                        >
                          {card.initial}
                        </span>
                        <div>
                          <div className="font-semibold text-base leading-tight flex items-center gap-1.5">
                            {card.name}
                            <span className="text-[11px] text-[var(--sage)] font-semibold flex items-center gap-1">
                              <Check className="h-3 w-3" strokeWidth={2.6} />{" "}
                              Verified
                            </span>
                          </div>
                          <p className="text-xs text-muted-foreground">
                            {card.role} · {card.location}
                          </p>
                        </div>
                      </div>
                      <div className="mt-3 text-[var(--clay)] text-sm flex items-center gap-2">
                        {card.rating}
                        <span className="text-muted-foreground text-xs font-medium">
                          {card.meta}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* ── Stats strip ──────────────────────────────────────────────────── */}
        <section className="px-4 pb-20" aria-label="Platform statistics">
          <div className="max-w-6xl mx-auto">
            <dl className="bg-[var(--ink)] text-[var(--bone)] rounded-3xl px-8 py-10 grid grid-cols-2 sm:grid-cols-4 gap-6 shadow-2xl">
              {stats.map((stat, i) => (
                <div
                  key={stat.n}
                  className={
                    i > 0 ? "sm:border-l border-[var(--bone)]/15 sm:pl-6" : ""
                  }
                >
                  <dt className="font-heading text-[40px] font-medium text-[var(--clay-tint)] leading-none">
                    {stat.n}
                  </dt>
                  <dd
                    className="text-sm mt-2 max-w-[15em]"
                    style={{ color: "#d9cdbf" }}
                  >
                    {stat.l}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* ── Services ─────────────────────────────────────────────────────── */}
        <section id="services" className="py-20 px-4">
          <div className="max-w-6xl mx-auto">
            <p className="text-center text-xs font-semibold uppercase tracking-[0.22em] text-primary mb-4">
              What we help with
            </p>
            <h2 className="font-heading font-medium text-center text-[clamp(30px,3.7vw,46px)] leading-[1.06] tracking-tight">
              Every job around the home
            </h2>
            <p className="text-center text-muted-foreground text-lg max-w-[34em] mx-auto mt-4 mb-12">
              From the urgent leak to the flat-pack box that&apos;s been sitting
              in the hallway for a month.
            </p>
            <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 list-none p-0 m-0">
              {services.map((svc, i) => {
                const Icon = svc.icon;
                return (
                  <li
                    key={svc.id}
                    className="bg-card border border-border rounded-[18px] p-6 hover:-translate-y-1 transition-transform duration-200"
                  >
                    <div
                      className={`w-11 h-11 rounded-xl flex items-center justify-center mb-4 ${
                        SERVICE_ICON_COLORS[i % 3]
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="text-lg font-semibold mb-1">
                      {svc.label}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {svc.description}
                    </p>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        {/* ── How it works ─────────────────────────────────────────────────── */}
        <section id="how" className="py-20 px-4 bg-card">
          <div className="max-w-6xl mx-auto">
            <p className="text-center text-xs font-semibold uppercase tracking-[0.22em] text-primary mb-4">
              How it works
            </p>
            <h2 className="font-heading font-medium text-center text-[clamp(30px,3.7vw,46px)] leading-[1.06] tracking-tight">
              Booked in three steps
            </h2>
            <ol className="grid sm:grid-cols-3 gap-6 mt-12 list-none p-0 m-0">
              {howSteps.map((step) => (
                <li key={step.num} className="pt-4">
                  <div className="w-9 h-9 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-heading text-sm font-semibold mb-4">
                    {step.num}
                  </div>
                  <h3 className="text-xl font-semibold mb-2">{step.title}</h3>
                  <p className="text-muted-foreground text-[15.5px] leading-relaxed">
                    {step.body}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ── Why — quote ──────────────────────────────────────────────────── */}
        <section className="py-20 px-4" aria-label="Our mission">
          <div className="max-w-6xl mx-auto">
            <div className="bg-[var(--plum)] text-[var(--cream)] rounded-[30px] py-16 px-[8%] text-center relative overflow-hidden">
              <span
                className="absolute font-heading text-[240px] opacity-[0.12] leading-none -top-10 left-6 select-none pointer-events-none"
                aria-hidden="true"
              >
                &ldquo;
              </span>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--plum-tint)] mb-4">
                Why women for women
              </p>
              <blockquote className="font-heading font-normal italic text-[clamp(24px,3.2vw,38px)] leading-[1.22] tracking-tight max-w-[18em] mx-auto">
                You shouldn&apos;t have to text a friend to sit with you while a
                stranger fixes your sink.
              </blockquote>
              <p className="max-w-[30em] mx-auto mt-6 text-[var(--plum-tint)] text-[17px] leading-relaxed">
                In most homes a woman is the one who books the pro and opens the
                door. Girl&apos;s Girl is built around that — comfort, respect,
                and no second-guessing who&apos;s in your space.
              </p>
            </div>
          </div>
        </section>

        {/* ── Safety ───────────────────────────────────────────────────────── */}
        <section id="safety" className="py-20 px-4">
          <div className="max-w-6xl mx-auto">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary mb-3">
                  Trust, built in
                </p>
                <h2 className="font-heading font-medium text-[clamp(28px,3.4vw,42px)] leading-[1.07] tracking-tight">
                  Every woman is verified before she can post or apply
                </h2>
                <ul className="grid gap-3 mt-6 list-none p-0 m-0">
                  {safetyChecks.map((check) => (
                    <li key={check.title} className="flex gap-3 items-start">
                      <span className="w-6 h-6 rounded-lg bg-[var(--sage-tint)] text-[var(--sage)] flex items-center justify-center shrink-0 mt-0.5">
                        <Check className="h-3.5 w-3.5" strokeWidth={2.6} />
                      </span>
                      <span className="text-[15px] text-muted-foreground">
                        <strong className="text-foreground font-semibold">
                          {check.title}
                        </strong>{" "}
                        — {check.body}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-card border border-border rounded-2xl p-7 shadow-lg">
                {safetyCardRows.map((row, i) => (
                  <div
                    key={row.label}
                    className={`flex justify-between items-center py-3 ${
                      i < safetyCardRows.length - 1
                        ? "border-b border-dashed border-border"
                        : ""
                    }`}
                  >
                    <span className="text-muted-foreground">{row.label}</span>
                    <span className="text-xs font-semibold text-[var(--sage)] bg-[var(--sage-tint)] px-3 py-1 rounded-full">
                      {row.status}
                    </span>
                  </div>
                ))}
                <div className="flex justify-between items-center pt-4 mt-2 border-t border-border">
                  <span className="font-semibold">
                    Girl&apos;s Girl trust score
                  </span>
                  <span className="font-heading text-2xl text-[var(--clay-deep)]">
                    A+
                  </span>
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
                <p
                  className="text-xs font-semibold uppercase tracking-[0.22em] mb-3"
                  style={{ color: "var(--clay-tint)" }}
                >
                  For tradeswomen
                </p>
                <h2 className="font-heading font-medium text-[clamp(28px,3.4vw,42px)] leading-[1.07] tracking-tight mb-4">
                  Your skills. Your schedule. Clients who want <em>you</em>.
                </h2>
                <p
                  className="text-[17px] leading-relaxed max-w-[26em]"
                  style={{ color: "var(--clay-tint)" }}
                >
                  We bring steady demand from women who specifically want a
                  woman pro — spend less time finding clients and more time on
                  the job.
                </p>
              </div>
              <div>
                <ul className="grid gap-3 mb-6 list-none p-0 m-0">
                  {proPerks.map((perk) => (
                    <li
                      key={perk}
                      className="flex gap-3 items-center text-[15.5px]"
                    >
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ background: "var(--cream)" }}
                        aria-hidden="true"
                      />
                      {perk}
                    </li>
                  ))}
                </ul>
                <Link href="#waitlist">
                  <Button
                    variant="outline"
                    className="rounded-full px-6 font-semibold"
                    style={{
                      borderColor: "var(--cream)",
                      color: "var(--ink)",
                      background: "var(--cream)",
                    }}
                  >
                    Apply as a provider →
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* ── Waitlist CTA ─────────────────────────────────────────────────── */}
        <section id="waitlist" className="py-20 px-4">
          <div className="max-w-6xl mx-auto">
            <div className="bg-card border border-border rounded-[30px] py-14 px-[7%] text-center shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary mb-3">
                Join the community
              </p>
              <h2 className="font-heading font-medium text-[clamp(28px,3.4vw,42px)] leading-[1.07] tracking-tight mb-2">
                {ctaTitle}
              </h2>
              <p className="text-muted-foreground text-lg max-w-[34em] mx-auto">
                {ctaBody}
              </p>
              {user ? (
                <div className="mt-8">
                  <Link href="/dashboard">
                    <Button
                      size="lg"
                      className="rounded-full text-[15px] px-8 font-semibold"
                    >
                      Go to Dashboard <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              ) : (
                <WaitlistForm
                  services={services.map((s) => ({ id: s.id, label: s.label }))}
                />
              )}
            </div>
          </div>
        </section>

        <SiteFooter />
      </main>

      <FeedbackWidget />
    </div>
  );
}
