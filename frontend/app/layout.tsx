import type { Metadata } from 'next'
import { GeistMono } from 'geist/font/mono'
import { Inter, Poppins } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import Link from 'next/link'
import { CookieConsentBanner } from '@/components/cookie-consent-banner'
import './globals.css'

/** Absolute URLs for metadata (icons, OG). Set NEXT_PUBLIC_SITE_URL on Vercel for production. */
function metadataBaseUrl(): URL {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim()
  if (explicit) {
    try {
      return new URL(explicit)
    } catch {
      /* fall through */
    }
  }
  if (process.env.VERCEL_URL) {
    return new URL(`https://${process.env.VERCEL_URL}`)
  }
  return new URL('http://localhost:3000')
}

/** Body/UI: neo-grotesque in the Helvetica Neue / Arial lineage (Inter). */
const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

/** Display / headings — distinct from body copy. */
const poppins = Poppins({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-poppins',
})

const SITE_NAME = "Girl's Girl"
const DEFAULT_TITLE = "Girl's Girl — Women's Services Platform"
const DEFAULT_DESCRIPTION =
  "A safe, verified women-only platform to request and provide services. Hire trusted female professionals for cleaning, plumbing, electrical work, and more."

export const metadata: Metadata = {
  metadataBase: metadataBaseUrl(),
  title: {
    default: DEFAULT_TITLE,
    template: `%s — ${SITE_NAME}`,
  },
  description: DEFAULT_DESCRIPTION,
  keywords: [
    "women services platform",
    "female professionals",
    "women only marketplace",
    "hire women",
    "women supporting women",
    "verified female providers",
  ],
  authors: [{ name: SITE_NAME }],
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
  },
  robots: {
    index: true,
    follow: true,
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${GeistMono.variable} ${poppins.variable}`}
    >
      <body className="font-sans antialiased bg-background">
        {children}
        <footer className="border-t border-border mt-auto py-6 px-4">
          <div className="max-w-6xl mx-auto flex flex-col items-center gap-3 text-xs text-muted-foreground">
            <div className="flex flex-wrap gap-x-6 gap-y-2 justify-center">
              <Link href="/blog" className="hover:text-foreground">Blog</Link>
              <Link href="/terms" className="hover:text-foreground">Terms &amp; Conditions</Link>
              <Link href="/privacy" className="hover:text-foreground">Privacy Policy</Link>
              <Link href="/cookies" className="hover:text-foreground">Cookie Policy</Link>
              <Link href="/accessibility" className="hover:text-foreground">Accessibility</Link>
            </div>
            <p>
              Girl&apos;s Girl · Women Supporting Women ·{" "}
              <a href="mailto:zawulyana@gmail.com" className="hover:text-foreground">
                zawulyana@gmail.com
              </a>
            </p>
          </div>
        </footer>
        <CookieConsentBanner />
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
