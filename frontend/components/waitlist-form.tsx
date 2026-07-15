"use client";

import { useState } from "react";
import { joinWaitlist } from "@/app/(frontend)/actions/waitlist";

interface WaitlistService {
  id: string;
  label: string;
}

interface WaitlistFormProps {
  services: WaitlistService[];
}

// ─── Shared input styling ──────────────────────────────────────────────────────

const INPUT =
  "w-full border border-border rounded-xl px-4 py-2.5 bg-background text-[15px] " +
  "placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-[var(--clay)]/25 transition";

// ─── Toggle pill ───────────────────────────────────────────────────────────────

function TogglePill({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`gg-wl-toggle flex-1 py-2.5 rounded-full text-[13.5px] font-semibold border-[1.5px] transition-colors ${
        active ? "is-active" : ""
      } ${
        active
          ? "bg-[var(--ink)] text-[var(--cream)] border-[var(--ink)]"
          : "bg-card border-border text-foreground hover:border-foreground"
      }`}
    >
      {children}
    </button>
  );
}

// ─── Service pill ──────────────────────────────────────────────────────────────

function ServicePill({
  label,
  selected,
  onToggle,
}: {
  label: string;
  selected: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className={`gg-wl-service text-[13px] font-medium px-3.5 py-1.5 rounded-full border-[1.5px] transition-colors ${
        selected ? "is-selected" : ""
      } ${
        selected
          ? "bg-[var(--clay)] text-white border-[var(--clay)]"
          : "bg-card border-border text-foreground hover:border-[var(--clay)]"
      }`}
    >
      {label}
    </button>
  );
}

// ─── Main form ────────────────────────────────────────────────────────────────

export function WaitlistForm({ services }: WaitlistFormProps) {
  const [role, setRole] = useState<"client" | "provider">("client");
  const [selectedServices, setServices] = useState<string[]>([]);
  const [pending, setPending] = useState(false);
  const [successName, setSuccessName] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function toggleService(id: string) {
    setServices((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    setError(null);

    const fd = new FormData(e.currentTarget);
    const name = fd.get("name") as string;
    const result = await joinWaitlist({
      name,
      email: fd.get("email") as string,
      role,
      services: role === "provider" ? selectedServices : [],
      area: fd.get("area") as string,
    });

    setPending(false);
    if (result.error) {
      setError(result.error);
    } else {
      setSuccessName(name.split(" ")[0]);
    }
  }

  if (successName) {
    return (
      <div className="py-6 text-center">
        <p className="font-heading font-medium text-[clamp(22px,2.4vw,30px)] mb-2">
          You&apos;re in, {successName}!
        </p>
        <p className="text-muted-foreground">
          We&apos;ll be in touch as soon as your spot is ready.
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="gg-waitlist-form max-w-md mx-auto mt-8 text-left space-y-4"
    >
      {/* Name + email */}
      <div className="grid sm:grid-cols-2 gap-3">
        <div>
          <label
            htmlFor="wl-name"
            className="block text-xs font-semibold mb-1.5"
          >
            Name
          </label>
          <input
            id="wl-name"
            name="name"
            required
            placeholder="Jane Smith"
            className={INPUT}
          />
        </div>
        <div>
          <label
            htmlFor="wl-email"
            className="block text-xs font-semibold mb-1.5"
          >
            Email
          </label>
          <input
            id="wl-email"
            name="email"
            type="email"
            required
            placeholder="jane@example.com"
            className={INPUT}
          />
        </div>
      </div>

      {/* Role toggle */}
      <div>
        <p className="text-xs font-semibold mb-2">I want to&hellip;</p>
        <div className="flex gap-2">
          <TogglePill
            active={role === "client"}
            onClick={() => setRole("client")}
          >
            Hire a woman pro
          </TogglePill>
          <TogglePill
            active={role === "provider"}
            onClick={() => setRole("provider")}
          >
            Offer my services
          </TogglePill>
        </div>
      </div>

      {/* Area — asked for both clients and providers */}
      <div>
        <label htmlFor="wl-area" className="block text-xs font-semibold mb-1.5">
          Area
        </label>
        <input
          id="wl-area"
          name="area"
          placeholder="e.g. Mission, SF"
          className={INPUT}
        />
      </div>

      {/* Provider-only: services */}
      {role === "provider" && (
        <div>
          <p className="text-xs font-semibold mb-2">Services I can do</p>
          <div className="flex flex-wrap gap-2">
            {services.map((s) => (
              <ServicePill
                key={s.id}
                label={s.label}
                selected={selectedServices.includes(s.id)}
                onToggle={() => toggleService(s.id)}
              />
            ))}
          </div>
        </div>
      )}

      {/* Error */}
      {error && <p className="text-sm text-red-600 font-medium">{error}</p>}

      {/* Submit */}
      <button
        type="submit"
        disabled={pending}
        className="w-full bg-[var(--clay)] text-white font-semibold py-3 rounded-full hover:bg-[var(--clay-deep)] transition-colors disabled:opacity-60 text-[15px]"
      >
        {pending ? "Joining…" : "Join the waitlist →"}
      </button>
    </form>
  );
}
