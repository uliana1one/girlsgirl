import type { Metadata } from 'next'
import { GeistMono } from 'geist/font/mono'
import { Inter, Poppins } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import './globals.css'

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

export const metadata: Metadata = {
  title: "Girl's Girl - Women Supporting Women",
  description: 'A platform exclusively for women to request and provide services to each other',
  generator: 'v0.app',
  icons: {
    icon: [{ url: '/icon.jpg', type: 'image/jpeg' }],
    apple: [{ url: '/icon.jpg', type: 'image/jpeg' }],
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
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
