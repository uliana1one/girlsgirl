import Link from "next/link"
import Image from "next/image"

import { getLandingContent } from "@/lib/cms/landing"

export async function SiteFooter() {
  const landing = await getLandingContent()

  return (
    <div className="py-16 px-4 border-t border-border">
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 mb-12">

          <div className="col-span-2 lg:col-span-1">
            <Link href="/" className="flex items-center mb-3 shrink-0" aria-label="Girl's Girl home">
              <Image
                src="/logo.svg"
                alt="Girl's Girl"
                width={1013}
                height={247}
                className="h-8 w-auto"
              />
            </Link>
            <p className="text-muted-foreground text-sm leading-relaxed max-w-[24em]">
              {landing.footerTagline}
            </p>
          </div>

          <nav aria-label="Service links">
            <h5 className="text-xs uppercase tracking-[0.12em] text-muted-foreground font-semibold mb-4">Services</h5>
            {landing.footerLinks.services.map(link => (
              <a key={link.label} href={link.href} className="block text-sm text-muted-foreground hover:text-foreground transition-colors py-1">
                {link.label}
              </a>
            ))}
          </nav>

          <nav aria-label="Platform links">
            <h5 className="text-xs uppercase tracking-[0.12em] text-muted-foreground font-semibold mb-4">Platform</h5>
            {landing.footerLinks.platform.map(link => (
              <Link key={link.label} href={link.href} className="block text-sm text-muted-foreground hover:text-foreground transition-colors py-1">
                {link.label}
              </Link>
            ))}
          </nav>

          <nav aria-label="Legal links">
            <h5 className="text-xs uppercase tracking-[0.12em] text-muted-foreground font-semibold mb-4">Legal</h5>
            {landing.footerLinks.legal.map(link => (
              <Link key={link.label} href={link.href} className="block text-sm text-muted-foreground hover:text-foreground transition-colors py-1">
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex flex-wrap justify-between items-center pt-6 border-t border-border gap-3 text-xs text-muted-foreground">
          <span>
            © 2026 Girl&apos;s Girl · Women Supporting Women ·{" "}
            <a href="mailto:zawulyana@gmail.com" className="hover:text-foreground transition-colors">zawulyana@gmail.com</a>
          </span>
          <span className="bg-[var(--plum-tint)] text-[var(--plum)] font-semibold px-3 py-1 rounded-full">Beta</span>
        </div>
      </div>
    </div>
  )
}
