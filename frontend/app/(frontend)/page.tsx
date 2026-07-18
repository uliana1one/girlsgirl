import type { Metadata } from "next";
import { WaitlistSection } from "@/components/cms/waitlist-section";
import { HomeMarketing } from "@/components/home/home-marketing";
import { FeedbackWidget } from "@/components/feedback-widget";
import { NavbarWrapper } from "@/components/navbar-wrapper";
import { SiteFooter } from "@/components/site-footer";
import { TrackOnMount } from "@/components/track-on-mount";
import { LANDING_VIEW } from "@/lib/analytics-events";
import { getLandingContent } from "@/lib/cms/landing";
import { SITE_URL } from "@/lib/site";
import { createClient } from "@/lib/supabase/server";

import "@/styles/girlsgirl-ui.css";

const DEFAULT_OG_IMAGE = "/gg_og.png";
/** Next strips `/` from root via Metadata API; keep explicit trailing slash for SEO. */
const HOME_CANONICAL = `${SITE_URL}/`;

export const metadata: Metadata = {
  title: "Girl's Girl | The Women-For-Women Home Services Marketplace",
  description:
    "Girl's Girl is a women-for-women home services marketplace: vetted tradeswomen for plumbing, electrical, repairs, cleaning, and moving in San Francisco.",
  openGraph: {
    title: "Girl's Girl | The Women-For-Women Home Services Marketplace",
    description:
      "Girl's Girl is a women-for-women home services marketplace: vetted tradeswomen for plumbing, electrical, repairs, cleaning, and moving in San Francisco.",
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
      <link rel="canonical" href={HOME_CANONICAL} />
      <meta property="og:url" content={HOME_CANONICAL} />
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

        <WaitlistSection
          userSignedIn={Boolean(user)}
          services={landing.services.map((service) => ({
            id: service.id,
            label: service.label,
          }))}
        />

        <SiteFooter />
      </main>

      <FeedbackWidget />
    </div>
  );
}
