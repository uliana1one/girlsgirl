import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { WaitlistForm } from "@/components/waitlist-form";
import { HomeMarketing } from "@/components/home/home-marketing";
import { FeedbackWidget } from "@/components/feedback-widget";
import { NavbarWrapper } from "@/components/navbar-wrapper";
import { SiteFooter } from "@/components/site-footer";
import { TrackOnMount } from "@/components/track-on-mount";
import { Button } from "@/components/ui/button";
import { LANDING_VIEW } from "@/lib/analytics-events";
import { getLandingContent } from "@/lib/cms/landing";
import { createClient } from "@/lib/supabase/server";

import "@/styles/girlsgirl-ui.css";

const DEFAULT_OG_IMAGE = "/gg_og.png";

export const metadata: Metadata = {
  title: "Girl's Girl | The Women-For-Women Home Services Marketplace",
  description:
    "Girl's Girl is a women-for-women home services marketplace: vetted tradeswomen for plumbing, electrical, repairs, cleaning, and moving in San Francisco.",
  openGraph: {
    title: "Girl's Girl | The Women-For-Women Home Services Marketplace",
    description:
      "Girl's Girl is a women-for-women home services marketplace: vetted tradeswomen for plumbing, electrical, repairs, cleaning, and moving in San Francisco.",
    url: "/",
    type: "website",
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: "Girl's Girl | The Women-For-Women Home Services Marketplace",
    description:
      "Girl's Girl is a women-for-women home services marketplace: vetted tradeswomen for plumbing, electrical, repairs, cleaning, and moving in San Francisco.",
    images: [DEFAULT_OG_IMAGE],
  },
  alternates: { canonical: "/" },
};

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
      name: "Girl's Girl",
      url: "https://www.girlsgirlhq.com/",
      logo: {
        "@type": "ImageObject",
        url: "https://www.girlsgirlhq.com/assets/logo.png",
      },
      image: "https://www.girlsgirlhq.com/gg_og.png",
      description:
        "Women-for-women home services marketplace serving San Francisco and nearby Bay Area communities.",
      slogan: "The girl's girl of home services",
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
      name: "Girl's Girl",
      url: "https://www.girlsgirlhq.com/",
      publisher: { "@id": "https://www.girlsgirlhq.com/#organization" },
      inLanguage: "en-US",
    },
    {
      "@type": "WebPage",
      "@id": "https://www.girlsgirlhq.com/#webpage",
      url: "https://www.girlsgirlhq.com/",
      name: "Girl's Girl | The Women-For-Women Home Services Marketplace",
      description:
        "Girl's Girl is a women-for-women home services marketplace: vetted tradeswomen for plumbing, electrical, repairs, cleaning, and moving in San Francisco.",
      isPartOf: { "@id": "https://www.girlsgirlhq.com/#website" },
      about: { "@id": "https://www.girlsgirlhq.com/#organization" },
      inLanguage: "en-US",
      datePublished: "2026-06-25",
      dateModified: "2026-07-05",
    },
    {
      "@type": "Service",
      "@id": "https://www.girlsgirlhq.com/#service",
      serviceType: "Home services",
      name: "Women-for-women home services",
      provider: { "@id": "https://www.girlsgirlhq.com/#organization" },
      areaServed: { "@id": "https://www.girlsgirlhq.com/#service-area" },
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Girl's Girl services",
        itemListElement: [
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "Plumbing",
              url: "https://www.girlsgirlhq.com/san-francisco/plumber",
            },
          },
          {
            "@type": "Offer",
            itemOffered: { "@type": "Service", name: "Electrical" },
          },
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "Handywork and repairs",
              url: "https://www.girlsgirlhq.com/san-francisco/handywoman",
            },
          },
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "Furniture and IKEA assembly",
              url: "https://www.girlsgirlhq.com/san-francisco/furniture-assembly",
            },
          },
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "House cleaning",
              url: "https://www.girlsgirlhq.com/san-francisco/house-cleaning",
            },
          },
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "Moving help",
              url: "https://www.girlsgirlhq.com/san-francisco/movers",
            },
          },
        ],
      },
    },
  ],
};

export default async function Home() {
  const supabase = await createClient();
  const [
    {
      data: { user },
    },
    landing,
  ] = await Promise.all([supabase.auth.getUser(), getLandingContent()]);

  return (
    <div className="relative min-h-screen flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <TrackOnMount event={LANDING_VIEW} />
      <NavbarWrapper user={user} />

      <main className="flex-1">
        <div className="cms-rich-html">
          <HomeMarketing userSignedIn={Boolean(user)} />
        </div>

        <section id="waitlist" className="py-20 px-4">
          <div className="max-w-6xl mx-auto">
            <div className="bg-card border border-border rounded-[30px] py-14 px-[7%] text-center shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary mb-3">
                09 / The waitlist
              </p>
              <h2 className="font-heading font-medium text-[clamp(28px,3.4vw,42px)] leading-[1.07] tracking-tight mb-2">
                Be first through the door
              </h2>
              <p className="text-muted-foreground text-lg max-w-[34em] mx-auto">
                Leave your email and we will tell you the moment booking opens
                in your area. Whether you need help with your home or you are a
                tradeswoman ready for clients who value her, this is where it
                starts. Launch happens trade by trade and neighborhood by
                neighborhood, and the list decides the order: the more waitlist
                demand an area shows, the sooner its roster goes live.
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
                  services={landing.services.map((s) => ({
                    id: s.id,
                    label: s.label,
                  }))}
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
