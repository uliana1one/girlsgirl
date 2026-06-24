import { cache } from "react";

import {
  SF_CITY,
  SF_FAQ,
  SF_HOOD_BROWSE,
  SF_INTERNAL_LINKS,
  SF_MOCK_PROVIDERS,
  SF_NEIGHBORHOODS,
  SF_SEO_PROSE,
  SERVICE_FILTERS,
  SORT_OPTIONS,
  type MockProvider,
  type Neighborhood,
  type ServiceFilter,
  type SortKey,
} from "@/lib/services-content";

import { cmsUnavailable, getCms } from "./payload";

export interface SfPageContent {
  city: { name: string; slug: string; state: string };
  pageTitle: string;
  pageSubtitle: string;
  metaTitle: string;
  metaDescription: string;
  serviceFilters: ServiceFilter[];
  neighborhoods: Neighborhood[];
  sortOptions: Array<{ value: SortKey; label: string }>;
  providers: MockProvider[];
  internalLinks: Array<{ label: string; href: string }>;
  hoodBrowse: Neighborhood[];
  seoProse: Array<{ heading?: string; body: string }>;
  faq: Array<{ question: string; answer: string }>;
}

function fallbackSf(): SfPageContent {
  return {
    city: { ...SF_CITY },
    pageTitle: `Female home-service pros in ${SF_CITY.name}`,
    pageSubtitle:
      "Every pro is a woman. Every pro is vetted, background-checked, and insured. Browse and book in minutes — no phone calls.",
    metaTitle: `Female Home-Service Pros in ${SF_CITY.name} | Vetted Women`,
    metaDescription: `Hire vetted, background-checked women pros in ${SF_CITY.name} — plumbing, electrical, IKEA assembly, cleaning, handywork and more. All pros are women, all jobs are insured.`,
    serviceFilters: SERVICE_FILTERS,
    neighborhoods: SF_NEIGHBORHOODS,
    sortOptions: [...SORT_OPTIONS],
    providers: SF_MOCK_PROVIDERS,
    internalLinks: SF_INTERNAL_LINKS,
    hoodBrowse: SF_HOOD_BROWSE,
    seoProse: SF_SEO_PROSE,
    faq: SF_FAQ,
  };
}

function mapSf(raw: Record<string, unknown>): SfPageContent {
  const fb = fallbackSf();
  const providers = (raw.providers as MockProvider[] | undefined)?.filter(
    Boolean
  );
  return {
    city: {
      name: (raw.cityName as string) || fb.city.name,
      slug: (raw.citySlug as string) || fb.city.slug,
      state: (raw.cityState as string) || fb.city.state,
    },
    pageTitle: (raw.pageTitle as string) || fb.pageTitle,
    pageSubtitle: (raw.pageSubtitle as string) || fb.pageSubtitle,
    metaTitle: (raw.metaTitle as string) || fb.metaTitle,
    metaDescription: (raw.metaDescription as string) || fb.metaDescription,
    serviceFilters: (raw.serviceFilters as ServiceFilter[] | undefined)?.length
      ? (raw.serviceFilters as ServiceFilter[])
      : fb.serviceFilters,
    neighborhoods: (raw.neighborhoods as Neighborhood[] | undefined)?.length
      ? (raw.neighborhoods as Neighborhood[])
      : fb.neighborhoods,
    sortOptions: (raw.sortOptions as SfPageContent["sortOptions"] | undefined)
      ?.length
      ? (raw.sortOptions as SfPageContent["sortOptions"])
      : fb.sortOptions,
    providers: providers?.length ? providers : fb.providers,
    internalLinks: (
      raw.internalLinks as SfPageContent["internalLinks"] | undefined
    )?.length
      ? (raw.internalLinks as SfPageContent["internalLinks"])
      : fb.internalLinks,
    hoodBrowse: (raw.hoodBrowse as Neighborhood[] | undefined)?.length
      ? (raw.hoodBrowse as Neighborhood[])
      : fb.hoodBrowse,
    seoProse: (raw.seoProse as SfPageContent["seoProse"] | undefined)?.length
      ? (raw.seoProse as SfPageContent["seoProse"])
      : fb.seoProse,
    faq: (raw.faq as SfPageContent["faq"] | undefined)?.length
      ? (raw.faq as SfPageContent["faq"])
      : fb.faq,
  };
}

export const getSfPageContent = cache(async (): Promise<SfPageContent> => {
  try {
    const cms = await getCms();
    const global = await cms.findGlobal({ slug: "sf-page" });
    return mapSf(global as unknown as Record<string, unknown>);
  } catch (error) {
    if (cmsUnavailable(error)) return fallbackSf();
    console.error("[cms] sf-page:", error);
    return fallbackSf();
  }
});
