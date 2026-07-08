import { cache } from "react";

import type { Landing as PayloadLanding } from "@/payload-types";

import {
  FOOTER_LINKS,
  HOW_STEPS,
  LANDING_NAV_LINKS,
  PRO_PERKS,
  PROVIDER_CARDS,
  SAFETY_CARD_ROWS,
  SAFETY_CHECKS,
  SERVICES,
  STATS,
  TRUST_BADGES,
} from "@/lib/landing-content";

import { landingIcon } from "./icons";
import { cmsUnavailable, getCms } from "./payload";

export interface LandingLink {
  href: string;
  label: string;
}

export interface LandingService {
  id: string;
  label: string;
  description: string;
  icon: ReturnType<typeof landingIcon>;
}

export interface LandingContent {
  heroBadge: string;
  heroTitle: string;
  heroSubtitle: string;
  ctaTitle: string;
  ctaBody: string;
  footerTagline: string;
  navLinks: LandingLink[];
  footerLinks: {
    services: LandingLink[];
    platform: LandingLink[];
    legal: LandingLink[];
  };
  trustBadges: string[];
  stats: Array<{ n: string; l: string }>;
  services: LandingService[];
  howSteps: Array<{ num: string; title: string; body: string }>;
  safetyChecks: Array<{ title: string; body: string }>;
  safetyCardRows: Array<{ label: string; status: string }>;
  proPerks: string[];
  providerCards: Array<{
    initial: string;
    name: string;
    role: string;
    location: string;
    rating: string;
    meta: string;
    colorVar: string;
  }>;
}

function fallbackLanding(): LandingContent {
  return {
    heroBadge: "Women Supporting Women",
    heroTitle: "The girl's girl of home services",
    heroSubtitle:
      "Girl's Girl is a marketplace that connects San Francisco women with vetted, women-owned trades. Every pro on the roster is a woman. Booking opens soon, and the waitlist is open now.",
    ctaTitle: "Be first through the door",
    ctaBody:
      "Leave your email and we will tell you the moment booking opens in your area.",
    footerTagline:
      "Home help, handled by women. Verified, trusted, booked in minutes.",
    navLinks: [...LANDING_NAV_LINKS],
    footerLinks: {
      services: [...FOOTER_LINKS.services],
      platform: [...FOOTER_LINKS.platform],
      legal: [...FOOTER_LINKS.legal],
    },
    trustBadges: [...TRUST_BADGES],
    stats: STATS.map((s) => ({ n: s.n, l: s.l })),
    services: SERVICES.map((s) => ({
      id: s.id,
      label: s.label,
      description: s.description,
      icon: s.icon,
    })),
    howSteps: HOW_STEPS.map((s) => ({
      num: s.num,
      title: s.title,
      body: s.body,
    })),
    safetyChecks: SAFETY_CHECKS.map((s) => ({ ...s })),
    safetyCardRows: SAFETY_CARD_ROWS.map((s) => ({ ...s })),
    proPerks: [...PRO_PERKS],
    providerCards: PROVIDER_CARDS.map((c) => ({ ...c })),
  };
}

function mapLanding(raw: PayloadLanding): LandingContent {
  const fb = fallbackLanding();
  const trustBadges = raw.trustBadges?.map((t) => t.text ?? "").filter(Boolean);
  const stats = raw.stats?.map((s) => ({
    n: s.value ?? "",
    l: s.label ?? "",
  }));
  const services = raw.services?.map((s) => ({
    id: s.id ?? "",
    label: s.label ?? "",
    description: s.description ?? "",
    icon: landingIcon(s.icon ?? "sparkles"),
  }));
  const howSteps = raw.howSteps?.map((s) => ({
    num: s.number ?? "",
    title: s.title ?? "",
    body: s.body ?? "",
  }));
  const footer = raw.footerLinks;

  return {
    heroBadge: raw.heroBadge || fb.heroBadge,
    heroTitle: raw.heroTitle || fb.heroTitle,
    heroSubtitle: raw.heroSubtitle || fb.heroSubtitle,
    ctaTitle: raw.ctaTitle || fb.ctaTitle,
    ctaBody: raw.ctaBody || fb.ctaBody,
    footerTagline: raw.footerTagline || fb.footerTagline,
    navLinks: raw.navLinks?.length ? raw.navLinks : fb.navLinks,
    footerLinks: {
      services: footer?.services?.length
        ? footer.services
        : fb.footerLinks.services,
      platform: footer?.platform?.length
        ? footer.platform
        : fb.footerLinks.platform,
      legal: footer?.legal?.length ? footer.legal : fb.footerLinks.legal,
    },
    trustBadges: trustBadges?.length ? trustBadges : fb.trustBadges,
    stats: stats?.length ? stats : fb.stats,
    services: services?.length ? services : fb.services,
    howSteps: howSteps?.length ? howSteps : fb.howSteps,
    safetyChecks: raw.safetyChecks?.length ? raw.safetyChecks : fb.safetyChecks,
    safetyCardRows: raw.safetyCardRows?.length
      ? raw.safetyCardRows
      : fb.safetyCardRows,
    proPerks: raw.proPerks?.map((p) => p.text ?? "").filter(Boolean).length
      ? raw.proPerks.map((p) => p.text ?? "")
      : fb.proPerks,
    providerCards: raw.providerCards?.length
      ? raw.providerCards
      : fb.providerCards,
  };
}

export const getLandingContent = cache(async (): Promise<LandingContent> => {
  try {
    const cms = await getCms();
    const global = await cms.findGlobal({ slug: "landing" });
    return mapLanding(global);
  } catch (error) {
    if (cmsUnavailable(error)) return fallbackLanding();
    console.error("[cms] landing:", error);
    return fallbackLanding();
  }
});

export const getLandingNavLinks = cache(async () => {
  const landing = await getLandingContent();
  return landing.navLinks;
});
