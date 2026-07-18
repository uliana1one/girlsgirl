import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { WaitlistForm } from "@/components/waitlist-form";
import { Button } from "@/components/ui/button";

export interface WaitlistServiceOption {
  id: string;
  label: string;
}

export interface WaitlistSectionProps {
  userSignedIn: boolean;
  services: WaitlistServiceOption[];
}

export function WaitlistSection({
  userSignedIn,
  services,
}: WaitlistSectionProps) {
  return (
    <section id="waitlist" className="py-20 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="bg-card border border-border rounded-[30px] py-14 px-[7%] text-center shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary mb-3">
            09 / The waitlist
          </p>
          <h2 className="font-heading font-medium text-[clamp(28px,3.4vw,42px)] leading-[1.07] tracking-tight mb-2">
            Be first through the door
          </h2>
          <p className="text-muted-foreground text-lg max-w-[34em] mx-auto">
            Leave your email and we will tell you the moment booking opens in
            your area. Whether you need help with your home or you are a
            tradeswoman ready for clients who value her, this is where it starts.
            Launch happens trade by trade and neighborhood by neighborhood, and
            the list decides the order: the more waitlist demand an area shows,
            the sooner its roster goes live.
          </p>
          {userSignedIn ? (
            <div className="mt-8">
              <Link href="/dashboard">
                <Button
                  size="lg"
                  className="rounded-full text-[15px] px-8 font-semibold"
                >
                  Go to Dashboard <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </div>
          ) : (
            <WaitlistForm services={services} />
          )}
        </div>
      </div>
    </section>
  );
}
