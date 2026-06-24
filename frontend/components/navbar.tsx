"use client"

import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"
import { User } from "@supabase/supabase-js"
import { LogOut, Menu, X } from "lucide-react"
import { useState } from "react"
import { LANDING_NAV_LINKS } from "@/lib/landing-content"

interface NavLink {
  href: string
  label: string
}

interface NavbarProps {
  user: User | null
  navLinks?: readonly NavLink[]
}

export function Navbar({ user, navLinks = LANDING_NAV_LINKS }: NavbarProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const pathname = usePathname()
  const isLanding = pathname === "/"

  const handleSignOut = () => { window.location.href = "/auth/sign-out" }

  return (
    <nav className="sticky top-0 z-40 border-b border-border backdrop-blur-md bg-background/85 font-sans">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-[72px]">

          {/* Logo */}
          <Link href="/" className="flex items-center shrink-0" aria-label="Girl's Girl home">
            <Image
              src="/logo.svg"
              alt="Girl's Girl"
              width={1013}
              height={247}
              priority
              className="h-8 w-auto"
            />
          </Link>

          {/* Desktop: section links (landing) or app links (inner pages) */}
          <div className="hidden md:flex items-center gap-7 font-medium text-[15px]">
            {isLanding
              ? navLinks.map(link => (
                  <a key={link.href} href={link.href} className="text-muted-foreground hover:text-foreground transition-colors">
                    {link.label}
                  </a>
                ))
              : (
                <>
                  <Link href="/blog"            className="text-muted-foreground hover:text-foreground transition-colors">Blog</Link>
                  {user && <Link href="/dashboard" className="text-muted-foreground hover:text-foreground transition-colors">Dashboard</Link>}
                </>
              )
            }
            <Link href="/sf" className="text-muted-foreground hover:text-foreground transition-colors">Browse pros</Link>
          </div>

          {/* Desktop: auth actions */}
          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <>
                {isLanding && (
                  <Link href="/dashboard">
                    <Button variant="ghost" className="font-medium">Dashboard</Button>
                  </Link>
                )}
                <Button variant="outline" onClick={handleSignOut} className="rounded-full">
                  <LogOut className="h-4 w-4 mr-2" />
                  Sign Out
                </Button>
              </>
            ) : (
              <>
                <Link href="/auth/login">
                  <Button variant="ghost" className="font-medium">Log In</Button>
                </Link>
                <Link href="/#waitlist">
                  <Button className="rounded-full px-5 font-semibold">Get Started</Button>
                </Link>
              </>
            )}
          </div>

          {/* Mobile burger */}
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label="Menu"
          >
            {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>

        {/* Mobile menu */}
        {isMenuOpen && (
          <div className="md:hidden py-4 border-t border-border flex flex-col gap-1">
            {isLanding && navLinks.map(link => (
              <a
                key={link.href}
                href={link.href}
                className="font-heading text-2xl py-3 border-b border-border text-foreground"
                onClick={() => setIsMenuOpen(false)}
              >
                {link.label}
              </a>
            ))}
            <Link href="/sf" onClick={() => setIsMenuOpen(false)}><Button variant="ghost" className="w-full justify-start">Browse pros</Button></Link>
            {!isLanding && user && (
              <>
                <Link href="/blog"      onClick={() => setIsMenuOpen(false)}><Button variant="ghost" className="w-full justify-start">Blog</Button></Link>
                <Link href="/dashboard" onClick={() => setIsMenuOpen(false)}><Button variant="ghost" className="w-full justify-start">Dashboard</Button></Link>
              </>
            )}
            {!isLanding && !user && (
              <Link href="/blog" onClick={() => setIsMenuOpen(false)}><Button variant="ghost" className="w-full justify-start">Blog</Button></Link>
            )}
            <div className="flex flex-col gap-2 pt-3">
              {user ? (
                <Button variant="outline" onClick={handleSignOut} className="justify-start rounded-full">
                  <LogOut className="h-4 w-4 mr-2" /> Sign Out
                </Button>
              ) : (
                <>
                  <Link href="/auth/login"    onClick={() => setIsMenuOpen(false)}><Button variant="ghost"   className="w-full">Log In</Button></Link>
                  <Link href="/#waitlist"  onClick={() => setIsMenuOpen(false)}><Button                   className="w-full rounded-full font-semibold">Get Started</Button></Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  )
}
