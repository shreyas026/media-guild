import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { SIGNATURE_LABEL, STATUS_SHORT, STATUS_TONE } from "@/lib/od";
import type { OdStatus, SignatureState } from "@/db/schema";

export const inputClass =
  "w-full rounded-lg border border-bone/15 bg-white/[0.03] px-3 py-2 text-sm text-bone placeholder:text-smoke-dim/70 transition focus:border-crimson/70 focus:outline-none focus:ring-1 focus:ring-crimson/40 disabled:opacity-60";

export const labelClass =
  "mb-1.5 block font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-smoke";

export const btnPrimary =
  "inline-flex items-center justify-center gap-2 rounded-lg bg-crimson px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-crimson-deep disabled:cursor-not-allowed disabled:opacity-60";

export const btnSecondary =
  "inline-flex items-center justify-center gap-2 rounded-lg border border-bone/20 bg-white/[0.03] px-4 py-2.5 text-sm font-medium text-bone transition hover:border-bone/40 hover:bg-white/[0.06] disabled:cursor-not-allowed disabled:opacity-60";

export const btnDanger =
  "inline-flex items-center justify-center gap-2 rounded-lg border border-crimson/30 bg-crimson/10 px-4 py-2.5 text-sm font-medium text-[#e28d8d] transition hover:bg-crimson/20 disabled:cursor-not-allowed disabled:opacity-60";

export const btnSmall =
  "inline-flex items-center justify-center gap-1.5 rounded-md border border-bone/20 bg-white/[0.03] px-2.5 py-1.5 text-xs font-medium text-bone transition hover:border-bone/40 hover:bg-white/[0.06] disabled:cursor-not-allowed disabled:opacity-60";

export function Card({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        "rounded-2xl border border-bone/10 bg-white/[0.025] p-5 shadow-[0_18px_50px_-30px_rgba(0,0,0,0.9)] md:p-6",
        className,
      )}
    >
      {children}
    </section>
  );
}

const badgeTones: Record<string, string> = {
  neutral: "border-bone/20 bg-white/[0.05] text-bone-dim",
  crimson: "border-crimson/40 bg-crimson/15 text-[#e28d8d]",
  green: "border-emerald-400/30 bg-emerald-400/10 text-emerald-200",
  amber: "border-amber-400/30 bg-amber-400/10 text-amber-200",
  blue: "border-sky-400/30 bg-sky-400/10 text-sky-200",
  red: "border-crimson/30 bg-crimson/10 text-[#e28d8d]",
};

export function Badge({
  children,
  tone = "neutral",
  className,
}: {
  children: ReactNode;
  tone?: keyof typeof badgeTones;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.12em]",
        badgeTones[tone] ?? badgeTones.neutral,
        className,
      )}
    >
      {children}
    </span>
  );
}

export function StatusBadge({ status }: { status: OdStatus }) {
  return <Badge tone={STATUS_TONE[status]}>{STATUS_SHORT[status]}</Badge>;
}

export function SignatureBadge({
  state,
  status,
}: {
  state: SignatureState;
  status?: OdStatus;
}) {
  if (state === "SIGNED") return <Badge tone="green">Principal signed</Badge>;
  if (state === "REQUIRED") {
    return (
      <Badge tone="crimson" className={status && status !== "APPROVED" ? "opacity-80" : undefined}>
        Principal sign needed
      </Badge>
    );
  }
  return <Badge tone="neutral">{SIGNATURE_LABEL.NOT_REQUIRED}</Badge>;
}

export function Alert({
  tone = "info",
  children,
  className,
}: {
  tone?: "info" | "success" | "error" | "warning";
  children: ReactNode;
  className?: string;
}) {
  const tones = {
    info: "border-sky-400/30 bg-sky-400/10 text-sky-100",
    success: "border-emerald-400/30 bg-emerald-400/10 text-emerald-100",
    error: "border-crimson/35 bg-crimson/10 text-[#f0c2c1]",
    warning: "border-amber-400/30 bg-amber-400/10 text-amber-100",
  };
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn("rounded-xl border px-4 py-3 text-sm leading-relaxed", tones[tone], className)}
    >
      {children}
    </div>
  );
}

export function Flash({
  ok,
  error,
  okTone = "success",
}: {
  ok?: string | string[];
  error?: string | string[];
  okTone?: "success" | "info";
}) {
  const okText = Array.isArray(ok) ? ok[0] : ok;
  const errorText = Array.isArray(error) ? error[0] : error;
  if (!okText && !errorText) return null;
  return (
    <div className="space-y-3">
      {okText ? <Alert tone={okTone}>{okText}</Alert> : null}
      {errorText ? <Alert tone="error">{errorText}</Alert> : null}
    </div>
  );
}

export function PageHeading({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow ? (
          <p className="mb-2 font-mono text-[10px] font-medium uppercase tracking-[0.24em] text-crimson">
            {eyebrow}
          </p>
        ) : null}
        <h1 className="font-display text-3xl leading-none tracking-wide text-bone md:text-4xl">
          {title}
        </h1>
        {description ? (
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-smoke">{description}</p>
        ) : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </header>
  );
}

export function EmptyState({
  title,
  children,
  className,
}: {
  title: string;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-dashed border-bone/15 bg-white/[0.015] px-6 py-10 text-center",
        className,
      )}
    >
      <p className="font-serif text-xl italic text-bone-dim">{title}</p>
      {children ? <div className="mx-auto mt-2 max-w-md text-sm text-smoke">{children}</div> : null}
    </div>
  );
}

export function Field({
  label,
  htmlFor,
  hint,
  children,
  className,
}: {
  label: string;
  htmlFor?: string;
  hint?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className={labelClass}>
        {label}
      </label>
      {children}
      {hint ? <p className="mt-1.5 text-xs leading-relaxed text-smoke-dim">{hint}</p> : null}
    </div>
  );
}

export function StatCard({
  label,
  value,
  hint,
  accent = false,
  href,
}: {
  label: string;
  value: string | number;
  hint?: string;
  accent?: boolean;
  href?: string;
}) {
  const inner = (
    <div
      className={cn(
        "h-full rounded-2xl border p-5 transition",
        accent
          ? "border-crimson/35 bg-crimson/[0.08] hover:border-crimson/60"
          : "border-bone/10 bg-white/[0.025] hover:border-bone/25",
      )}
    >
      <p className={labelClass}>{label}</p>
      <p className="mt-1 font-display text-4xl leading-none text-bone">{value}</p>
      {hint ? <p className="mt-2 text-xs leading-relaxed text-smoke">{hint}</p> : null}
    </div>
  );
  if (href) {
    return (
      <a href={href} className="block h-full rounded-2xl focus-visible:outline-offset-4">
        {inner}
      </a>
    );
  }
  return inner;
}
