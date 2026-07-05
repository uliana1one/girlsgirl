import type { LucideIcon } from "lucide-react";
import {
  Wrench,
  Zap,
  Hammer,
  Package2,
  Sparkles,
  Truck,
} from "lucide-react";

// ─── Navigation ────────────────────────────────────────────────────────────────

export const LANDING_NAV_LINKS = [
  { href: "/san-francisco", label: "San Francisco services" },
  { href: "/for-tradeswomen", label: "For tradeswomen" },
  { href: "/about", label: "About" },
] as const;

// ─── Hero ───────────────────────────────────────────────────────────────────────

export const TRUST_BADGES = [
  "100% women pros",
  "Video verified",
  "Safe & supportive",
] as const;

export interface ProviderCard {
  initial: string;
  name: string;
  role: string;
  location: string;
  rating: string;
  meta: string;
  colorVar: string; // CSS custom property name, e.g. "--clay"
}

export const PROVIDER_CARDS: ProviderCard[] = [
  {
    initial: "M",
    name: "Maya R.",
    role: "Plumber",
    location: "Mission",
    rating: "★★★★★",
    meta: "Joining at launch",
    colorVar: "--clay",
  },
  {
    initial: "D",
    name: "Dana K.",
    role: "Handywoman",
    location: "Noe Valley",
    rating: "★★★★★",
    meta: "Joining at launch",
    colorVar: "--plum",
  },
  {
    initial: "L",
    name: "Lena P.",
    role: "Electrician",
    location: "Richmond",
    rating: "★★★★★",
    meta: "Joining at launch",
    colorVar: "--sage",
  },
];

// ─── Stats ──────────────────────────────────────────────────────────────────────

export const STATS: ReadonlyArray<{ n: string; l: string; src?: string }> = [
  {
    n: "96%",
    l: "of homeowners say they would be happy to hire a tradeswoman",
    src: "My Local Toolbox survey, UK, 2023",
  },
  {
    n: "+450%",
    l: 'growth in a year in searches for a "lady plumber near me"',
    src: "Google search data via My Local Toolbox, UK",
  },
  {
    n: "3.2%",
    l: "of US plumbers, pipefitters, and steamfitters are women",
    src: "IWPR / BLS, 2024",
  },
  {
    n: "1 roster",
    l: "built entirely of women, for women, across all six trades",
    src: "Girl's Girl",
  },
];

// ─── Services ──────────────────────────────────────────────────────────────────

export interface Service {
  id: string;
  label: string;
  description: string;
  icon: LucideIcon;
}

export const SERVICES: Service[] = [
  {
    id: "plumbing",
    label: "Plumbing",
    description:
      "Leaks, clogs, water heaters, toilets, and full installs, handled by licensed women plumbers.",
    icon: Wrench,
  },
  {
    id: "electrical",
    label: "Electrical",
    description:
      "Outlets, fixtures, panels, and EV chargers by licensed female electricians.",
    icon: Zap,
  },
  {
    id: "handywork",
    label: "Handywork and repairs",
    description:
      "Mounting, patching, doors, and the whole odd-jobs list, done by a vetted handywoman.",
    icon: Hammer,
  },
  {
    id: "furniture",
    label: "Furniture and IKEA assembly",
    description:
      "Flat-pack beds, shelves, and desks built square, leveled, and tidied up after.",
    icon: Package2,
  },
  {
    id: "cleaning",
    label: "House cleaning",
    description:
      "Standard, deep, and move-out cleans by vetted women pros.",
    icon: Sparkles,
  },
  {
    id: "moving",
    label: "Moving help",
    description:
      "Careful packing, lifting, and local moves across the city with a crew you chose.",
    icon: Truck,
  },
];

// ─── How it works ───────────────────────────────────────────────────────────────

export const HOW_STEPS: ReadonlyArray<{
  num: string;
  title: string;
  body: string;
}> = [
  {
    num: "1",
    title: "Post your job",
    body: "Describe the work in a sentence or two and set your neighborhood. It takes about a minute, and there is nothing to pay to post.",
  },
  {
    num: "2",
    title: "Compare vetted women",
    body: "See matching profiles with rates, skills, and reviews side by side. You pick the pro; nobody is assigned to you.",
  },
  {
    num: "3",
    title: "She does the work",
    body: "Your pro confirms the scope before she starts, so the price you approved is the price you pay. Changes need your OK first.",
  },
  {
    num: "4",
    title: "Pay in the app",
    body: "No cash at the door. You pay through the platform when the job is done, and both sides leave a review that stays on the record.",
  },
];

// ─── Safety ─────────────────────────────────────────────────────────────────────

export const SAFETY_CHECKS: ReadonlyArray<{ title: string; body: string }> = [
  {
    title: "Video verified",
    body: "Every member records a short verification clip — no anonymity, no fakes.",
  },
  {
    title: "Identity confirmed",
    body: "We cross-check names and profiles before anyone joins the platform.",
  },
  {
    title: "Community rated",
    body: "Every job earns a review from both sides, keeping quality high.",
  },
  {
    title: "Women-only space",
    body: "Clients and providers are all women. The platform is built around that trust.",
  },
  {
    title: "Secure in-app payment",
    body: "No cash at the door. Payments are held safely until the job is done.",
  },
];

export const SAFETY_CARD_ROWS: ReadonlyArray<{
  label: string;
  status: string;
}> = [
  { label: "Identity", status: "Verified" },
  { label: "Video check", status: "Passed" },
  { label: "Community rating", status: "Active" },
  { label: "Payment", status: "Secured" },
  { label: "Women-only", status: "Always" },
];

// ─── For providers ──────────────────────────────────────────────────────────────

export const PRO_PERKS: readonly string[] = [
  "Free to join — we take a small fee per completed job only",
  "Pick your jobs, hours, and service area",
  "Get paid securely and on time, in-app",
  "Build a reputation with reviews from verified clients",
];

// ─── Footer ─────────────────────────────────────────────────────────────────────

export const FOOTER_LINKS = {
  services: [
    { href: "/sf?service=plumbing", label: "Plumbing" },
    { href: "/sf?service=handywork", label: "Handywork" },
    { href: "/sf?service=cleaning", label: "Cleaning" },
    { href: "/sf?service=electrical", label: "Electrical" },
  ],
  platform: [
    { href: "/#how", label: "How it works" },
    { href: "/#safety", label: "Safety" },
    { href: "/#providers", label: "For providers" },
    { href: "/blog", label: "Blog" },
  ],
  legal: [
    { href: "/terms", label: "Terms & Conditions" },
    { href: "/privacy", label: "Privacy Policy" },
    { href: "/cookies", label: "Cookie Policy" },
    { href: "/accessibility", label: "Accessibility" },
  ],
} as const;
