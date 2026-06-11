// Single source of truth for the SF services browse page.
// Components consume these typed constants directly — no data scattered in JSX.

// ─── City ─────────────────────────────────────────────────────────────────────

export const SF_CITY = {
  name: "San Francisco",
  slug: "sf",
  state: "CA",
} as const

// ─── Filter types ──────────────────────────────────────────────────────────────

export interface ServiceFilter {
  slug:  string
  label: string
}

export interface Neighborhood {
  slug:  string
  label: string
}

export const SERVICE_FILTERS: ServiceFilter[] = [
  { slug: "all",        label: "All services"  },
  { slug: "plumbing",   label: "Plumbing"      },
  { slug: "electrical", label: "Electrical"    },
  { slug: "handywork",  label: "Handywork"     },
  { slug: "assembly",   label: "IKEA assembly" },
  { slug: "cleaning",   label: "Cleaning"      },
  { slug: "moving",     label: "Moving"        },
]

export const SF_NEIGHBORHOODS: Neighborhood[] = [
  { slug: "all",             label: "All neighborhoods" },
  { slug: "mission",         label: "Mission"           },
  { slug: "soma",            label: "SoMa"              },
  { slug: "noe",             label: "Noe Valley"        },
  { slug: "marina",          label: "Marina"            },
  { slug: "sunset",          label: "Sunset"            },
  { slug: "richmond",        label: "Richmond"          },
  { slug: "bernal",          label: "Bernal Heights"    },
  { slug: "pacific-heights", label: "Pacific Heights"   },
  { slug: "hayes-valley",    label: "Hayes Valley"      },
]

export const SORT_OPTIONS = [
  { value: "rating", label: "Top rated"   },
  { value: "jobs",   label: "Most jobs"   },
  { value: "rate",   label: "Lowest rate" },
] as const

export type SortKey = (typeof SORT_OPTIONS)[number]["value"]

// ─── Provider cards ───────────────────────────────────────────────────────────

export type PillVariant = "clay" | "plum" | "sage"

export interface ProviderTag {
  label:   string
  variant: PillVariant
}

export interface MockProvider {
  id:                string
  initial:           string
  name:              string
  role:              string        // display label, e.g. "Plumber"
  serviceSlug:       string        // matches SERVICE_FILTERS slug
  neighborhoodSlug:  string        // matches SF_NEIGHBORHOODS slug
  neighborhoodLabel: string        // display label, e.g. "Mission District"
  rating:            number        // 0–5
  jobs:              number
  ratePerHour:       number
  tags:              ProviderTag[]
  colorVar:          string        // CSS custom property, e.g. "--clay"
}

export const SF_MOCK_PROVIDERS: MockProvider[] = [
  {
    id: "maya-r",
    initial: "M", name: "Maya R.", role: "Plumber",
    serviceSlug: "plumbing", neighborhoodSlug: "mission", neighborhoodLabel: "Mission District",
    rating: 4.9, jobs: 128, ratePerHour: 90,
    tags: [{ label: "Same-day", variant: "clay" }, { label: "Licensed", variant: "sage" }],
    colorVar: "--clay",
  },
  {
    id: "dana-k",
    initial: "D", name: "Dana K.", role: "Handywoman",
    serviceSlug: "handywork", neighborhoodSlug: "soma", neighborhoodLabel: "SoMa",
    rating: 4.8, jobs: 76, ratePerHour: 75,
    tags: [{ label: "Assembly", variant: "plum" }, { label: "Insured", variant: "sage" }],
    colorVar: "--plum",
  },
  {
    id: "lena-p",
    initial: "L", name: "Lena P.", role: "Electrician",
    serviceSlug: "electrical", neighborhoodSlug: "noe", neighborhoodLabel: "Noe Valley",
    rating: 5.0, jobs: 204, ratePerHour: 110,
    tags: [{ label: "Licensed", variant: "clay" }, { label: "Top rated", variant: "sage" }],
    colorVar: "--sage",
  },
  {
    id: "sofia-t",
    initial: "S", name: "Sofia T.", role: "Furniture assembler",
    serviceSlug: "assembly", neighborhoodSlug: "marina", neighborhoodLabel: "Marina",
    rating: 4.9, jobs: 91, ratePerHour: 65,
    tags: [{ label: "IKEA pro", variant: "plum" }, { label: "Same-day", variant: "clay" }],
    colorVar: "--clay",
  },
  {
    id: "aiko-m",
    initial: "A", name: "Aiko M.", role: "House cleaner",
    serviceSlug: "cleaning", neighborhoodSlug: "sunset", neighborhoodLabel: "Sunset",
    rating: 4.8, jobs: 142, ratePerHour: 55,
    tags: [{ label: "Deep clean", variant: "sage" }, { label: "Eco-friendly", variant: "clay" }],
    colorVar: "--plum",
  },
]

// ─── Internal SEO cross-links ──────────────────────────────────────────────────

export interface InternalLink {
  label: string
  href:  string
}

export const SF_INTERNAL_LINKS: InternalLink[] = [
  { label: "Female plumber · Mission",          href: "/sf?service=plumbing&hood=mission"          },
  { label: "Female electrician · Noe Valley",   href: "/sf?service=electrical&hood=noe"            },
  { label: "IKEA assembly · SoMa",              href: "/sf?service=assembly&hood=soma"             },
  { label: "House cleaning · Marina",           href: "/sf?service=cleaning&hood=marina"           },
  { label: "Handywoman · Sunset",               href: "/sf?service=handywork&hood=sunset"          },
  { label: "Female mover · Mission",            href: "/sf?service=moving&hood=mission"            },
  { label: "TV mounting · Pacific Heights",     href: "/sf?service=handywork&hood=pacific-heights" },
  { label: "Female painter · Bernal Heights",   href: "/sf?service=handywork&hood=bernal"          },
  { label: "Furniture assembly · Hayes Valley", href: "/sf?service=assembly&hood=hayes-valley"     },
]

export const SF_HOOD_BROWSE: Neighborhood[] = [
  { slug: "mission",        label: "Mission District" },
  { slug: "soma",           label: "SoMa"             },
  { slug: "noe",            label: "Noe Valley"       },
  { slug: "marina",         label: "Marina"           },
  { slug: "sunset",         label: "Sunset"           },
  { slug: "richmond",       label: "Richmond"         },
  { slug: "castro",         label: "Castro"           },
  { slug: "bernal",         label: "Bernal Heights"   },
  { slug: "pacific-heights",label: "Pacific Heights"  },
  { slug: "hayes-valley",   label: "Hayes Valley"     },
  { slug: "russian-hill",   label: "Russian Hill"     },
  { slug: "potrero",        label: "Potrero Hill"     },
  { slug: "cole-valley",    label: "Cole Valley"      },
  { slug: "north-beach",    label: "North Beach"      },
]

// ─── FAQ ──────────────────────────────────────────────────────────────────────

export interface FaqItem {
  question: string
  answer:   string
}

export const SF_FAQ: FaqItem[] = [
  {
    question: "Are Girl's Girl pros background-checked?",
    answer:
      "Yes. Every pro is ID-verified and background-checked before her first job. Skilled trades have their licences confirmed separately.",
  },
  {
    question: "How much does a female plumber cost in San Francisco?",
    answer:
      "Rates vary by pro and scope, typically $80–$120 / hour in San Francisco. You see each pro's rate up front and pay securely in-app — no surprises at the door.",
  },
  {
    question: "Which San Francisco neighborhoods do you cover?",
    answer:
      "We're launching across San Francisco — Mission, SoMa, Noe Valley, the Marina, the Sunset, Richmond and more — with new neighborhoods added each month.",
  },
  {
    question: "Are the pros licensed and insured?",
    answer:
      "Skilled trades such as plumbing and electrical are licensed where required. All jobs booked through Girl's Girl are insured.",
  },
  {
    question: "Can I request the same pro again?",
    answer:
      "Absolutely. After your first job you can re-book the same woman directly from your dashboard — no searching again.",
  },
]

// ─── SEO prose blocks ─────────────────────────────────────────────────────────

export const SF_SEO_PROSE: Array<{ heading?: string; body: string }> = [
  {
    body: "Most home jobs in San Francisco still mean letting a stranger into your space. Girl's Girl exists so you can hire a woman you'd actually feel comfortable with — for everything from a leaking faucet to a hallway full of flat-pack boxes. Every pro on the platform is a woman, and every pro is vetted before she ever knocks on your door.",
  },
  {
    heading: "What you can book",
    body: "Our SF pros cover plumbing, electrical work, general handywork and repairs, furniture and IKEA assembly, house cleaning, moving help, painting, and TV or shelf mounting. Browse by service above, then narrow to your neighborhood to see who's available nearby.",
  },
  {
    heading: "Vetted, licensed, insured",
    body: "Each pro is ID-verified and background-checked, and skilled trades like plumbing and electrical have their licences confirmed. Jobs are insured and paid securely in-app, so there's no cash at the door.",
  },
]
