/**
 * Seed Payload CMS with default content from the codebase.
 * Optionally migrates blog_posts from Supabase when SUPABASE env vars are set.
 *
 * Usage:
 *   DATABASE_URI=... PAYLOAD_SECRET=... pnpm seed:cms
 *   # with Supabase migration:
 *   SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... pnpm seed:cms
 */
import 'dotenv/config'
import { createClient } from '@supabase/supabase-js'
import { getPayload } from 'payload'

import config from '../payload.config.ts'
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
} from '../lib/landing-content.ts'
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
} from '../lib/services-content.ts'

const ICON_BY_SERVICE_ID: Record<string, string> = {
  plumbing: 'wrench',
  electrical: 'zap',
  handywork: 'hammer',
  furniture: 'package',
  cleaning: 'sparkles',
  moving: 'truck',
  painting: 'paintbrush',
  mounting: 'monitor',
  errands: 'shopping-bag',
}

async function seed() {
  const payload = await getPayload({ config })

  await payload.updateGlobal({
    slug: 'landing',
    data: {
      heroBadge: "Women Supporting Women",
      heroTitle: "Get Things Done with a Girl's Girl",
      heroSubtitle:
        "A safe, women-only platform where you can request help with tasks or offer your professional services. Verified members only, because we look out for each other.",
      ctaTitle: 'Ready to Join?',
      ctaBody:
        "Be part of a community that's got your back. Whether you need help or want to help, we're stronger together.",
      footerTagline: 'Home help, handled by women. Verified, trusted, booked in minutes.',
      navLinks: LANDING_NAV_LINKS.map((l) => ({ ...l })),
      footerLinks: {
        services: FOOTER_LINKS.services.map((l) => ({ ...l })),
        platform: FOOTER_LINKS.platform.map((l) => ({ ...l })),
        legal: FOOTER_LINKS.legal.map((l) => ({ ...l })),
      },
      trustBadges: TRUST_BADGES.map((text) => ({ text })),
      stats: STATS.map((s) => ({ value: s.n, label: s.l })),
      services: SERVICES.map((s) => ({
        id: s.id,
        label: s.label,
        description: s.description,
        icon: ICON_BY_SERVICE_ID[s.id] ?? 'sparkles',
      })),
      howSteps: HOW_STEPS.map((s) => ({ number: s.num, title: s.title, body: s.body })),
      safetyChecks: SAFETY_CHECKS.map((s) => ({ ...s })),
      safetyCardRows: SAFETY_CARD_ROWS.map((s) => ({ ...s })),
      proPerks: PRO_PERKS.map((text) => ({ text })),
      providerCards: PROVIDER_CARDS.map((c) => ({ ...c })),
    },
  })
  console.log('✓ landing global')

  await payload.updateGlobal({
    slug: 'sf-page',
    data: {
      cityName: SF_CITY.name,
      citySlug: SF_CITY.slug,
      cityState: SF_CITY.state,
      pageTitle: `Female home-service pros in ${SF_CITY.name}`,
      pageSubtitle:
        'Every pro is a woman. Every pro is vetted, background-checked, and insured. Browse and book in minutes — no phone calls.',
      metaTitle: `Female Home-Service Pros in ${SF_CITY.name} | Vetted Women`,
      metaDescription: `Hire vetted, background-checked women pros in ${SF_CITY.name} — plumbing, electrical, IKEA assembly, cleaning, handywork and more.`,
      serviceFilters: SERVICE_FILTERS.map((f) => ({ ...f })),
      neighborhoods: SF_NEIGHBORHOODS.map((n) => ({ ...n })),
      sortOptions: SORT_OPTIONS.map((o) => ({ ...o })),
      providers: SF_MOCK_PROVIDERS.map((p) => ({ ...p })),
      internalLinks: SF_INTERNAL_LINKS.map((l) => ({ ...l })),
      hoodBrowse: SF_HOOD_BROWSE.map((h) => ({ ...h })),
      seoProse: SF_SEO_PROSE.map((b) => ({ ...b })),
      faq: SF_FAQ.map((f) => ({ ...f })),
    },
  })
  console.log('✓ sf-page global')

  const legalPages = [
    { slug: 'terms', title: 'Terms & Conditions', metaDescription: 'Platform terms governing membership and use.' },
    { slug: 'privacy', title: 'Privacy Policy', metaDescription: 'How we handle and protect your personal data.' },
    { slug: 'cookies', title: 'Cookie Policy', metaDescription: 'What cookies we use and how to control them.' },
    { slug: 'accessibility', title: 'Accessibility Statement', metaDescription: 'Our WCAG 2.1 AA accessibility commitment.' },
  ]
  for (const page of legalPages) {
    const existing = await payload.find({
      collection: 'pages',
      where: { slug: { equals: page.slug } },
      limit: 1,
    })
    const data = {
      ...page,
      dateLabel: page.slug === 'accessibility' ? 'Last reviewed' : 'Effective date',
      dateValue: 'June 5, 2026',
      html: `<p class="text-muted-foreground">Edit this page in Payload CMS → Pages → ${page.title}.</p>`,
    }
    if (existing.docs[0]) {
      await payload.update({
        collection: 'pages',
        id: existing.docs[0].id,
        data,
        draft: false,
      })
    } else {
      await payload.create({ collection: 'pages', data, draft: false })
    }
  }
  console.log('✓ legal pages (terms, privacy, cookies, accessibility)')

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.SUPABASE_URL
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (supabaseUrl && supabaseKey) {
    const supabase = createClient(supabaseUrl, supabaseKey)
    const { data: siteContent } = await supabase.from('site_content').select('key, value')
    if (siteContent?.length) {
      const c = Object.fromEntries(siteContent.map((r) => [r.key, r.value]))
      await payload.updateGlobal({
        slug: 'landing',
        data: {
          heroBadge: c.hero_badge,
          heroTitle: c.hero_title,
          heroSubtitle: c.hero_subtitle,
          ctaTitle: c.cta_title,
          ctaBody: c.cta_body,
        },
      })
      console.log(`✓ merged ${siteContent.length} site_content rows into landing`)
    }

    const { data: posts } = await supabase
      .from('blog_posts')
      .select('*')
      .order('created_at', { ascending: true })

    for (const post of posts ?? []) {
      const existing = await payload.find({
        collection: 'posts',
        where: { slug: { equals: post.slug } },
        limit: 1,
      })
      const data = {
        title: post.title,
        slug: post.slug,
        description: post.description ?? '',
        author: post.author ?? "Girl's Girl",
        reviewer: post.reviewer ?? undefined,
        version: post.version ?? 'v1',
        html: post.content ?? '',
        published: post.published ?? false,
        seoNoindex: post.seo_noindex ?? false,
        publishedAt: post.published_at ?? undefined,
        scheduledAt: post.scheduled_at ?? undefined,
      }
      if (existing.docs[0]) {
        await payload.update({ collection: 'posts', id: existing.docs[0].id, data })
      } else {
        await payload.create({ collection: 'posts', data })
      }
    }
    if (posts?.length) console.log(`✓ migrated ${posts.length} blog_posts`)
  } else {
    console.log('⊘ skipped Supabase migration (no SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY)')
  }

  console.log('Done. Edit content at /cms')
  process.exit(0)
}

seed().catch((err) => {
  console.error(err)
  process.exit(1)
})
