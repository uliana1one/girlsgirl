import Link from "next/link"
import { Check } from "lucide-react"
import type { MockProvider, PillVariant } from "@/lib/services-content"

const PILL_CLASSES: Record<PillVariant, string> = {
  clay: "bg-[var(--clay-tint)] text-[var(--clay-deep)]",
  plum: "bg-[var(--plum-tint)] text-[var(--plum)]",
  sage: "bg-[var(--sage-tint)] text-[var(--sage)]",
}

interface ProviderCardProps {
  provider: MockProvider
}

export function ProviderCard({ provider }: ProviderCardProps) {
  const firstName = provider.name.split(" ")[0]
  const stars = Math.round(provider.rating)

  return (
    <article className="bg-card border border-border rounded-[18px] p-[18px] hover:-translate-y-0.5 hover:shadow-lg transition-all duration-200">
      <div className="flex items-center gap-3 mb-3">
        <span
          className="w-11 h-11 rounded-full flex items-center justify-center text-white font-bold text-lg shrink-0"
          style={{ background: `var(${provider.colorVar})` }}
          aria-hidden="true"
        >
          {provider.initial}
        </span>
        <div>
          <h3 className="font-semibold text-base leading-tight flex items-center gap-1.5">
            {provider.name}
            <span className="text-[11px] text-[var(--sage)] font-semibold flex items-center gap-0.5">
              <Check className="h-3 w-3" strokeWidth={2.6} aria-hidden="true" />
              Verified
            </span>
          </h3>
          <p className="text-xs text-muted-foreground">{provider.role} · {provider.neighborhoodLabel}</p>
        </div>
      </div>

      <div className="flex justify-between items-center mb-3">
        <span className="text-[var(--clay)]" aria-label={`${provider.rating} stars`}>
          {"★".repeat(stars)}
          <span className="text-muted-foreground text-xs font-medium ml-1.5">{provider.jobs} jobs</span>
        </span>
        <span className="font-bold text-[15px]">
          ${provider.ratePerHour}
          <span className="text-xs text-muted-foreground font-normal">/hr</span>
        </span>
      </div>

      <div className="flex flex-wrap gap-1.5 mb-4 min-h-[26px]">
        {provider.tags.map(tag => (
          <span
            key={tag.label}
            className={`text-xs font-semibold px-2.5 py-1 rounded-full ${PILL_CLASSES[tag.variant]}`}
          >
            {tag.label}
          </span>
        ))}
      </div>

      <Link
        href="/#waitlist"
        className="block w-full bg-[var(--clay)] text-white font-semibold text-[13.5px] py-2.5 rounded-full text-center hover:bg-[var(--clay-deep)] transition-colors"
      >
        Book {firstName}
      </Link>
    </article>
  )
}
