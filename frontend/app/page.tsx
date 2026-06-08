import type { Metadata } from "next"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { createClient } from "@/lib/supabase/server"
import { Navbar } from "@/components/navbar"
import { FeedbackWidget } from "@/components/feedback-widget"
import { TrackOnMount } from "@/components/track-on-mount"
import { LANDING_VIEW } from "@/lib/analytics-events"
import { Heart, Shield, Users, ArrowRight, Sparkles } from "lucide-react"

export const metadata: Metadata = {
  title: "Girl's Girl — Hire Trusted Female Professionals",
  description:
    "Connect with verified female professionals for cleaning, plumbing, electrical work, carpentry, and more. A safe, women-only marketplace built on trust.",
  openGraph: {
    title: "Girl's Girl — Hire Trusted Female Professionals",
    description:
      "Connect with verified female professionals for cleaning, plumbing, electrical work, carpentry, and more. A safe, women-only marketplace built on trust.",
    url: "/",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Girl's Girl — Hire Trusted Female Professionals",
    description:
      "Connect with verified female professionals for cleaning, plumbing, electrical work, carpentry, and more.",
  },
  alternates: {
    canonical: "/",
  },
}

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      name: "Girl's Girl",
      url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://girlsgirl.vercel.app",
      description:
        "A safe, verified women-only services marketplace connecting clients with trusted female professionals.",
      foundingDate: "2026",
      sameAs: [],
    },
    {
      "@type": "Service",
      name: "Girl's Girl Services Marketplace",
      provider: { "@type": "Organization", name: "Girl's Girl" },
      description:
        "Book verified female professionals for home services, trades, professional services, and more.",
      areaServed: "US",
      serviceType: [
        "Cleaning",
        "Plumbing",
        "Electrical",
        "Carpentry",
        "Painting",
        "Landscaping",
        "Locksmith",
        "Appliance Repair",
        "Professional Services",
      ],
    },
  ],
}

export default async function Home() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  return (
    <div className="min-h-screen flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <TrackOnMount event={LANDING_VIEW} />
      <Navbar user={user} />
      
      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/10" />
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-24 sm:py-32 relative">
            <div className="text-center max-w-3xl mx-auto">
              <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-medium mb-6">
                <Sparkles className="h-4 w-4" />
                Women Supporting Women
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-foreground mb-6 text-balance">
                Get Things Done with a
                <span className="text-primary block mt-2">Girl&apos;s Girl</span>
              </h1>
              <p className="text-lg sm:text-xl text-muted-foreground mb-10 leading-relaxed text-pretty">
                A safe, women-only platform where you can request help with tasks or offer your professional services. 
                Verified members only, because we look out for each other.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                {user ? (
                  <Link href="/dashboard">
                    <Button size="lg" className="text-lg px-8 py-6 w-full sm:w-auto">
                      Go to Dashboard
                      <ArrowRight className="ml-2 h-5 w-5" />
                    </Button>
                  </Link>
                ) : (
                  <>
                    <Link href="/auth/sign-up">
                      <Button size="lg" className="text-lg px-8 py-6 w-full sm:w-auto">
                        Join the Community
                        <ArrowRight className="ml-2 h-5 w-5" />
                      </Button>
                    </Link>
                    <Link href="/auth/login">
                      <Button size="lg" variant="outline" className="text-lg px-8 py-6 w-full sm:w-auto">
                        I Already Have an Account
                      </Button>
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-20 bg-card">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-3xl sm:text-4xl font-bold text-center mb-4">How It Works</h2>
            <p className="text-muted-foreground text-center mb-12 max-w-2xl mx-auto">
              Simple, safe, and supportive. Here&apos;s how Girl&apos;s Girl helps women help each other.
            </p>
            
            <div className="grid md:grid-cols-3 gap-8">
              <div className="bg-background rounded-2xl p-8 border border-border hover:border-primary/30 transition-colors">
                <div className="w-14 h-14 bg-primary/10 rounded-xl flex items-center justify-center mb-6">
                  <Shield className="h-7 w-7 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-3">Verified Members</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Every member goes through video verification to ensure a safe, women-only community you can trust.
                </p>
              </div>

              <div className="bg-background rounded-2xl p-8 border border-border hover:border-primary/30 transition-colors">
                <div className="w-14 h-14 bg-primary/10 rounded-xl flex items-center justify-center mb-6">
                  <Heart className="h-7 w-7 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-3">Request Help</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Need something done? Submit a request and we&apos;ll match you with a trusted professional from our community.
                </p>
              </div>

              <div className="bg-background rounded-2xl p-8 border border-border hover:border-primary/30 transition-colors">
                <div className="w-14 h-14 bg-primary/10 rounded-xl flex items-center justify-center mb-6">
                  <Users className="h-7 w-7 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-3">Become a Provider</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Got skills to share? Sign up as a provider and help fellow women while earning on your own terms.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <div className="bg-gradient-to-br from-primary/10 via-accent/5 to-primary/5 rounded-3xl p-12 border border-primary/20">
              <h2 className="text-3xl sm:text-4xl font-bold mb-4">Ready to Join?</h2>
              <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
                Be part of a community that&apos;s got your back. Whether you need help or want to help, we&apos;re stronger together.
              </p>
              {!user && (
                <Link href="/auth/sign-up">
                  <Button size="lg" className="text-lg px-8 py-6">
                    Get Started Today
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border py-8 font-sans">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-muted-foreground text-sm">
              Girl&apos;s Girl - Women Supporting Women
            </p>
            <p className="text-muted-foreground text-sm">
              Have feedback? email the founder at <a href="mailto:zawulyana@gmail.com" className="text-primary hover:underline font-medium">zawulyana@gmail.com</a>.
            </p> 
          </div>
        </div>
      </footer>

      <FeedbackWidget />
    </div>
  )
}
