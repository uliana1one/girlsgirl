"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useEffect, useRef } from "react";
import { createRoot, type Root } from "react-dom/client";

import { WaitlistForm } from "@/components/waitlist-form";
import { Button } from "@/components/ui/button";
import { normalizeCmsComponentHtml } from "@/lib/cms/split-cms-html";

export interface WaitlistServiceOption {
  id: string;
  label: string;
}

interface CmsRichHtmlProps {
  html: string;
  className?: string;
  userSignedIn?: boolean;
  waitlistServices?: WaitlistServiceOption[];
}

function setupFaqAccordion(root: HTMLElement) {
  function onClick(event: MouseEvent) {
    const target = event.target;
    if (!(target instanceof Element)) return;

    const button = target.closest<HTMLButtonElement>(".faq-q");
    if (!button || !root.contains(button)) return;

    const item = button.closest(".faq-item");
    if (!item) return;

    const isOpen = item.classList.contains("open");

    root.querySelectorAll<HTMLElement>(".faq-item.open").forEach((openItem) => {
      openItem.classList.remove("open");
      openItem
        .querySelector<HTMLButtonElement>(".faq-q")
        ?.setAttribute("aria-expanded", "false");
    });

    if (!isOpen) {
      item.classList.add("open");
      button.setAttribute("aria-expanded", "true");
    }
  }

  root.addEventListener("click", onClick);
  return () => root.removeEventListener("click", onClick);
}

function scheduleRootUnmount(root: Root) {
  queueMicrotask(() => {
    root.unmount();
  });
}

function WaitlistFormEmbed({
  userSignedIn,
  services,
}: {
  userSignedIn: boolean;
  services: WaitlistServiceOption[];
}) {
  if (userSignedIn) {
    return (
      <div className="mt-6">
        <Link href="/dashboard" className="btn btn--primary">
          Go to Dashboard <ArrowRight className="ml-2 h-4 w-4 inline" />
        </Link>
      </div>
    );
  }

  return <WaitlistForm services={services} />;
}

function WaitlistSection({
  userSignedIn,
  services,
}: {
  userSignedIn: boolean;
  services: WaitlistServiceOption[];
}) {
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

function renderCmsComponent(
  name: string,
  userSignedIn: boolean,
  waitlistServices: WaitlistServiceOption[],
) {
  switch (name) {
    case "waitlist":
      return (
        <WaitlistSection
          userSignedIn={userSignedIn}
          services={waitlistServices}
        />
      );
    case "waitlist-form":
      return (
        <WaitlistFormEmbed
          userSignedIn={userSignedIn}
          services={waitlistServices}
        />
      );
    default:
      return (
        <p className="text-sm text-muted-foreground">
          Unknown CMS component: {name}
        </p>
      );
  }
}

export function CmsRichHtml({
  html,
  className,
  userSignedIn = false,
  waitlistServices = [],
}: CmsRichHtmlProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const rootsRef = useRef<Map<HTMLElement, Root>>(new Map());
  const htmlRef = useRef("");
  const renderHtml = normalizeCmsComponentHtml(html);
  const servicesKey = waitlistServices
    .map((service) => `${service.id}:${service.label}`)
    .join("|");

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let cancelled = false;

    if (htmlRef.current !== renderHtml) {
      for (const root of rootsRef.current.values()) {
        scheduleRootUnmount(root);
      }
      rootsRef.current.clear();
      host.innerHTML = renderHtml;
      htmlRef.current = renderHtml;
    }

    const activeSlots = new Set<HTMLElement>();

    host.querySelectorAll<HTMLElement>("[data-gg-component]").forEach((slot) => {
      if (cancelled) return;

      const name = slot.getAttribute("data-gg-component")?.trim();
      if (!name) return;

      activeSlots.add(slot);

      let mount = rootsRef.current.get(slot);
      if (!mount) {
        mount = createRoot(slot);
        rootsRef.current.set(slot, mount);
      }

      mount.render(renderCmsComponent(name, userSignedIn, waitlistServices));
    });

    for (const [slot, mount] of rootsRef.current.entries()) {
      if (!activeSlots.has(slot)) {
        rootsRef.current.delete(slot);
        scheduleRootUnmount(mount);
      }
    }

    const cleanupAccordion = setupFaqAccordion(host);

    return () => {
      cancelled = true;
      cleanupAccordion();
    };
  }, [renderHtml, servicesKey, userSignedIn, waitlistServices]);

  useEffect(() => {
    return () => {
      for (const mount of rootsRef.current.values()) {
        scheduleRootUnmount(mount);
      }
      rootsRef.current.clear();
    };
  }, []);

  return <div ref={hostRef} className={className} />;
}
