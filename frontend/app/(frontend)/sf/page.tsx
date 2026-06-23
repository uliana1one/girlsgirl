import { SITE_URL } from "@/lib/site";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { NavbarWrapper } from "@/components/navbar-wrapper";
import { Breadcrumb } from "@/components/breadcrumb";
import { SiteFooter } from "@/components/site-footer";
import { ServicesPageClient } from "@/components/services/services-page-client";
import { getSfPageContent } from "@/lib/cms/sf";

type PageProps = {
  searchParams: Promise<{ service?: string; hood?: string }>;
};

const DEFAULT_OG_IMAGE = "/gg_og.png";

export async function generateMetadata(): Promise<Metadata> {
  const sf = await getSfPageContent();
  return {
    title: sf.metaTitle,
    description: sf.metaDescription,
    alternates: { canonical: `/${sf.city.slug}` },
    openGraph: {
      title: `${sf.metaTitle} — Girl's Girl`,
      description: sf.metaDescription,
      type: "website",
      images: [DEFAULT_OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: `${sf.metaTitle} — Girl's Girl`,
      description: sf.metaDescription,
      images: [DEFAULT_OG_IMAGE],
    },
  };
}

export default async function SFServicesPage({ searchParams }: PageProps) {
  const [sf, params, supabase] = await Promise.all([
    getSfPageContent(),
    searchParams,
    createClient(),
  ]);
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const base = SITE_URL;

  const itemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `Female home-service pros in ${sf.city.name}`,
    numberOfItems: sf.providers.length,
    itemListElement: sf.providers.map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: `${p.name} — ${p.role} in ${p.neighborhoodLabel}`,
      url: `${base}/${sf.city.slug}`,
    })),
  };

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: sf.faq.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      <NavbarWrapper user={user} />

      <main className="flex-1">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-6">
          <Breadcrumb
            items={[
              { label: sf.city.name, href: `/${sf.city.slug}` },
              { label: "Female home-service pros" },
            ]}
          />

          <div className="mt-6">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary mb-2">
              {sf.city.name}, {sf.city.state}
            </p>
            <h1 className="font-heading font-medium text-[clamp(28px,3.2vw,44px)] leading-[1.08] tracking-tight mb-3">
              {sf.pageTitle}
            </h1>
            <p className="text-muted-foreground text-lg max-w-[46em]">
              {sf.pageSubtitle}
            </p>
          </div>
        </div>

        <ServicesPageClient
          initialService={params.service}
          initialHood={params.hood}
          serviceFilters={sf.serviceFilters}
          neighborhoods={sf.neighborhoods}
          sortOptions={sf.sortOptions}
          providers={sf.providers}
        />

        <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 border-t border-border">
          <h2 className="font-heading font-medium text-xl mb-5">
            Popular in {sf.city.name}
          </h2>
          <ul className="grid grid-cols-2 sm:grid-cols-3 gap-2 list-none p-0 m-0">
            {sf.internalLinks.map((link) => (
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

        <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 border-t border-border">
          <h2 className="font-heading font-medium text-xl mb-5">
            Browse by neighborhood
          </h2>
          <div className="flex flex-wrap gap-2">
            {sf.hoodBrowse.map((hood) => (
              <a
                key={hood.slug}
                href={`/${sf.city.slug}?hood=${hood.slug}`}
                className="text-sm font-medium px-4 py-2 rounded-full bg-card border border-border hover:border-foreground transition-colors"
              >
                {hood.label}
              </a>
            ))}
          </div>
        </section>

        <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 border-t border-border">
          <div className="max-w-[72ch] space-y-6">
            {sf.seoProse.map((block, i) => (
              <div key={i}>
                {block.heading && (
                  <h2 className="font-heading font-medium text-lg mb-2">
                    {block.heading}
                  </h2>
                )}
                <p className="text-muted-foreground leading-relaxed">
                  {block.body}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 border-t border-border">
          <h2 className="font-heading font-medium text-xl mb-6">
            Frequently asked questions
          </h2>
          <div className="max-w-[72ch] divide-y divide-border">
            {sf.faq.map((item) => (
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

        <SiteFooter />
      </main>
    </div>
  );
}
