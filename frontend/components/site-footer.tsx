import Link from "next/link";
import Image from "next/image";

import { getLandingContent } from "@/lib/cms/landing";
import { SITE_NAME } from "@/lib/site";

export async function SiteFooter() {
  const landing = await getLandingContent();

  return (
    <div className="py-16 px-4 border-t border-border">
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          <div className="col-span-2 lg:col-span-1">
            <Link
              href="/"
              className="flex items-center mb-3 shrink-0"
              aria-label={`${SITE_NAME} home`}
            >
              <Image
                src="/logo.svg"
                alt={SITE_NAME}
                width={1013}
                height={247}
                className="h-8 w-auto"
              />
            </Link>
            <p className="text-muted-foreground text-sm leading-relaxed max-w-[24em]">
              Women-for-women home
              <br />
              services
              <br />
              in San Francisco.
            </p>
            <a
              href="mailto:hello@girlsgirlhq.com"
              className="inline-block mt-2 text-sm text-primary hover:text-foreground transition-colors"
            >
              hello@girlsgirlhq.com
            </a>
          </div>

          <nav aria-label="Service links">
            <div className="text-xs uppercase tracking-[0.12em] text-muted-foreground font-semibold mb-4">
              Services
            </div>
            {landing.footerLinks.services.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="block text-sm text-muted-foreground hover:text-foreground transition-colors py-1"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <nav aria-label="Platform links">
            <div className="text-xs uppercase tracking-[0.12em] text-muted-foreground font-semibold mb-4">
              Platform
            </div>
            {landing.footerLinks.platform.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="block text-sm text-muted-foreground hover:text-foreground transition-colors py-1"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <nav aria-label="Legal links">
            <div className="text-xs uppercase tracking-[0.12em] text-muted-foreground font-semibold mb-4">
              Legal
            </div>
            {landing.footerLinks.legal.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="block text-sm text-muted-foreground hover:text-foreground transition-colors py-1"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex flex-wrap items-center pt-6 border-t border-border gap-3 text-xs text-muted-foreground">
          <span>
            © 2026 {SITE_NAME} • San Francisco, CA Built for women, by women.
          </span>
        </div>
      </div>
    </div>
  );
}
