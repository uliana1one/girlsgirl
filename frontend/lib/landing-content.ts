import type { LucideIcon } from "lucide-react"
import {
  Wrench, Zap, Hammer, Package2, Sparkles, Truck,
  Paintbrush, Monitor, ShoppingBag,
} from "lucide-react"

// ─── Navigation ────────────────────────────────────────────────────────────────

export const LANDING_NAV_LINKS = [
  { href: "#how",       label: "How it works" },
  { href: "#services",  label: "Services" },
  { href: "#safety",    label: "Safety" },
  { href: "#providers", label: "For providers" },
] as const

// ─── Hero ───────────────────────────────────────────────────────────────────────

export const TRUST_BADGES = [
  "100% women pros",
  "Video verified",
  "Safe & supportive",
] as const

export interface ProviderCard {
  initial:    string
  name:       string
  role:       string
  location:   string
  rating:     string
  meta:       string
  colorVar:   string   // CSS custom property name, e.g. "--clay"
}

export const PROVIDER_CARDS: ProviderCard[] = [
  { initial: "M", name: "Maya R.", role: "Plumber",     location: "East Village", rating: "★★★★★", meta: "128 jobs · $90/hr",     colorVar: "--clay" },
  { initial: "D", name: "Dana K.", role: "Handywoman",  location: "Downtown",     rating: "★★★★★", meta: "76 jobs · IKEA pro",    colorVar: "--plum" },
  { initial: "L", name: "Lena P.", role: "Electrician", location: "Midtown",      rating: "★★★★★", meta: "204 jobs · licensed",   colorVar: "--sage" },
]

// ─── Stats ──────────────────────────────────────────────────────────────────────

export const STATS: ReadonlyArray<{ n: string; l: string }> = [
  { n: "96%",        l: "of women prefer hiring a female professional for home jobs" },
  { n: "41%",        l: "feel safer with a woman pro in their home" },
  { n: "2×",         l: "demand for women tradespeople outstrips supply" },
  { n: "1 platform", l: "built entirely around women, for women" },
]

// ─── Services ──────────────────────────────────────────────────────────────────

export interface Service {
  id:          string
  label:       string
  description: string
  icon:        LucideIcon
}

export const SERVICES: Service[] = [
  { id: "plumbing",   label: "Plumbing",              description: "Leaks, clogs, faucets, installs — handled fast.",       icon: Wrench    },
  { id: "electrical", label: "Electrical",            description: "Outlets, fixtures, switches by licensed pros.",         icon: Zap       },
  { id: "handywork",  label: "Handywork & repairs",   description: "Mounting, patching, doors, the odd-jobs list.",         icon: Hammer    },
  { id: "furniture",  label: "Furniture assembly",    description: "Flat-pack, shelves, beds — built and tidied up.",       icon: Package2  },
  { id: "cleaning",   label: "House cleaning",        description: "Regular, deep or move-out cleans you can trust.",       icon: Sparkles  },
  { id: "moving",     label: "Moving help",           description: "Lifting, hauling, loading — extra hands, no stress.",   icon: Truck     },
  { id: "painting",   label: "Painting",              description: "Walls, touch-ups, accent rooms done clean.",            icon: Paintbrush},
  { id: "mounting",   label: "Mounting & smart home", description: "TVs, shelves, cameras, doorbells, fixtures.",           icon: Monitor   },
  { id: "errands",    label: "Errands & odd jobs",    description: "The little tasks you never get around to.",             icon: ShoppingBag},
]

// ─── How it works ───────────────────────────────────────────────────────────────

export const HOW_STEPS: ReadonlyArray<{ num: string; title: string; body: string }> = [
  { num: "1", title: "Describe what you need",              body: "Describe the job and your location in a sentence. No phone calls, no back-and-forth." },
  { num: "2", title: "Get matched with a verified woman",   body: "Browse verified women pros nearby with reviews, skills and availability. You choose who comes." },
  { num: "3", title: "Book, pay securely, relax",           body: "Pay in-app after the job. Rate your pro so the next woman knows she's great too." },
]

// ─── Safety ─────────────────────────────────────────────────────────────────────

export const SAFETY_CHECKS: ReadonlyArray<{ title: string; body: string }> = [
  { title: "Video verified",       body: "Every member records a short verification clip — no anonymity, no fakes." },
  { title: "Identity confirmed",   body: "We cross-check names and profiles before anyone joins the platform." },
  { title: "Community rated",      body: "Every job earns a review from both sides, keeping quality high." },
  { title: "Women-only space",     body: "Clients and providers are all women. The platform is built around that trust." },
  { title: "Secure in-app payment",body: "No cash at the door. Payments are held safely until the job is done." },
]

export const SAFETY_CARD_ROWS: ReadonlyArray<{ label: string; status: string }> = [
  { label: "Identity",         status: "Verified" },
  { label: "Video check",      status: "Passed"   },
  { label: "Community rating", status: "Active"   },
  { label: "Payment",          status: "Secured"  },
  { label: "Women-only",       status: "Always"   },
]

// ─── For providers ──────────────────────────────────────────────────────────────

export const PRO_PERKS: readonly string[] = [
  "Free to join — we take a small fee per completed job only",
  "Pick your jobs, hours, and service area",
  "Get paid securely and on time, in-app",
  "Build a reputation with reviews from verified clients",
]

// ─── Footer ─────────────────────────────────────────────────────────────────────

export const FOOTER_LINKS = {
  services: [
    { href: "/sf?service=plumbing",   label: "Plumbing"   },
    { href: "/sf?service=handywork",  label: "Handywork"  },
    { href: "/sf?service=cleaning",   label: "Cleaning"   },
    { href: "/sf?service=electrical", label: "Electrical" },
  ],
  platform: [
    { href: "/#how",       label: "How it works"  },
    { href: "/#safety",    label: "Safety"        },
    { href: "/#providers", label: "For providers" },
    { href: "/blog",       label: "Blog"          },
  ],
  legal: [
    { href: "/terms",         label: "Terms & Conditions" },
    { href: "/privacy",       label: "Privacy Policy"     },
    { href: "/cookies",       label: "Cookie Policy"      },
    { href: "/accessibility", label: "Accessibility"      },
  ],
} as const
