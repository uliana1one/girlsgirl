"use client"

import { useState, useMemo } from "react"
import { ProviderCard } from "@/components/services/provider-card"
import type { MockProvider, Neighborhood, ServiceFilter, SortKey } from "@/lib/services-content"

interface ServicesPageClientProps {
  initialService?: string
  initialHood?: string
  serviceFilters: ServiceFilter[]
  neighborhoods: Neighborhood[]
  sortOptions: Array<{ value: SortKey; label: string }>
  providers: MockProvider[]
}

export function ServicesPageClient({
  initialService,
  initialHood,
  serviceFilters,
  neighborhoods,
  sortOptions,
  providers,
}: ServicesPageClientProps) {
  const [serviceSlug, setServiceSlug] = useState(initialService ?? "all")
  const [hoodSlug, setHoodSlug] = useState(initialHood ?? "all")
  const [sortKey, setSortKey] = useState<SortKey>("rating")

  const filtered = useMemo(() => {
    const matches = providers.filter(p =>
      (serviceSlug === "all" || p.serviceSlug === serviceSlug) &&
      (hoodSlug === "all" || p.neighborhoodSlug === hoodSlug)
    )
    return [...matches].sort((a, b) => {
      if (sortKey === "rate") return a.ratePerHour - b.ratePerHour
      if (sortKey === "jobs") return b.jobs - a.jobs
      return b.rating - a.rating
    })
  }, [providers, serviceSlug, hoodSlug, sortKey])

  const activeServiceLabel = serviceFilters.find(s => s.slug === serviceSlug)?.label
  const activeHoodLabel = neighborhoods.find(n => n.slug === hoodSlug)?.label

  return (
    <>
      <div className="sticky top-[72px] z-30 bg-background/95 backdrop-blur border-b border-border py-3.5">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap gap-2 items-center">
            <div className="flex flex-wrap gap-2 flex-1">
              {serviceFilters.map(f => (
                <button
                  key={f.slug}
                  onClick={() => setServiceSlug(f.slug)}
                  className={`text-[13px] font-medium px-4 py-2 rounded-full border-[1.5px] transition-colors whitespace-nowrap ${
                    serviceSlug === f.slug
                      ? "bg-[var(--ink)] text-[var(--bone)] border-[var(--ink)]"
                      : "bg-card border-border hover:border-foreground"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="flex gap-2 shrink-0">
              <select
                value={hoodSlug}
                onChange={e => setHoodSlug(e.target.value)}
                aria-label="Filter by neighborhood"
                className="px-4 py-2 border-[1.5px] border-border rounded-full bg-card font-medium text-[13px] cursor-pointer"
              >
                {neighborhoods.map(n => (
                  <option key={n.slug} value={n.slug}>{n.label}</option>
                ))}
              </select>
              <select
                value={sortKey}
                onChange={e => setSortKey(e.target.value as SortKey)}
                aria-label="Sort by"
                className="px-4 py-2 border-[1.5px] border-border rounded-full bg-card font-medium text-[13px] cursor-pointer"
              >
                {sortOptions.map(o => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <p className="text-sm text-muted-foreground mb-6">
          <strong className="text-foreground">{filtered.length}</strong>{" "}
          vetted {filtered.length === 1 ? "pro" : "pros"} available
          {activeServiceLabel && serviceSlug !== "all" && ` · ${activeServiceLabel}`}
          {activeHoodLabel && hoodSlug !== "all" && ` · ${activeHoodLabel}`}
        </p>

        {filtered.length > 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map(p => (
              <ProviderCard key={p.id} provider={p} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 text-muted-foreground">
            <p className="mb-3">No pros match those filters yet — we&apos;re onboarding more every week.</p>
            <a href="/#waitlist" className="text-primary font-semibold hover:underline">
              Join the waitlist →
            </a>
          </div>
        )}
      </div>
    </>
  )
}
