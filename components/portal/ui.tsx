import type { ReactNode } from "react";
import Link from "next/link";
import { cn } from "@/lib/cn";
import { SIGNATURE_LABEL, STATUS_SHORT, STATUS_TONE } from "@/lib/od";
import type { OdStatus, SignatureState } from "@/db/schema";
import { CountUp } from "./count-up";

export const inputClass = "portal-input px-3.5 py-2.5 text-sm";

export const labelClass =
  "mb-1.5 block font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-smoke";

export const btnPrimary =
  "portal-btn-primary inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition duration-300 disabled:cursor-not-allowed disabled:opacity-60";

export const btnSecondary =
  "portal-btn-secondary inline-flex items-center justify-center gap-2 rounded-xl border border-bone/15 px-4 py-2.5 text-sm font-medium text-bone transition duration-300 hover:border-bone/35 disabled:cursor-not-allowed disabled:opacity-60";

export const btnDanger =
  "portal-btn-danger inline-flex items-center justify-center gap-2 rounded-xl border border-crimson/30 px-4 py-2.5 text-sm font-medium text-[#f0b3ae] transition duration-300 hover:border-crimson/55 disabled:cursor-not-allowed disabled:opacity-60";

export const btnSmall =
  "portal-btn-secondary inline-flex items-center justify-center gap-1.5 rounded-lg border border-bone/15 px-2.5 py-1.5 text-xs font-medium text-bone transition duration-300 hover:border-bone/35 disabled:cursor-not-allowed disabled:opacity-60";

export function Card({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("portal-panel p-5 md:p-6", className)}>{children}</section>
  );
}

const badgeTones: Record<string, string> = {
  neutral: "border-bone/15 bg-white/[0.045] text-bone-dim",
  crimson: "border-crimson/40 bg-crimson/15 text-[#f0b3ae]",
  green: "border-emerald-400/25 bg-emerald-400/10 text-emerald-200",
  amber: "border-amber-400/25 bg-amber-400/10 text-amber-200",
  blue: "border-sky-400/25 bg-sky-400/10 text-sky-200",
  red: "border-crimson/30 bg-crimson/10 text-[#f0b3ae]",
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
    info: "border-sky-400/25 bg-sky-400/[0.08] text-sky-100",
    success: "border-emerald-400/25 bg-emerald-400/[0.08] text-emerald-100",
    error: "border-crimson/35 bg-crimson/[0.1] text-[#f3c8c4]",
    warning: "border-amber-400/25 bg-amber-400/[0.08] text-amber-100",
  };
  const dots = {
    info: "bg-sky-300",
    success: "bg-emerald-300",
    error: "bg-crimson",
    warning: "bg-amber-300",
  };
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm leading-relaxed shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]",
        tones[tone],
        className,
      )}
    >
      <span className={cn("mt-1.5 size-1.5 shrink-0 rounded-full", dots[tone])} aria-hidden />
      <div className="min-w-0 flex-1">{children}</div>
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
      {okText ? (
        <div className="portal-flash">
          <Alert tone={okTone}>{okText}</Alert>
        </div>
      ) : null}
      {errorText ? (
        <div className="portal-flash-error portal-flash" key={errorText}>
          <Alert tone="error">{errorText}</Alert>
        </div>
      ) : null}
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
    <header className="portal-page-heading flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow ? (
          <p className="mb-2 flex items-center font-mono text-[10px] font-medium uppercase tracking-[0.24em] text-smoke">
            <span className="portal-eyebrow-dot" aria-hidden />
            <span className="text-crimson">{eyebrow}</span>
          </p>
        ) : null}
        <h1 className="font-display text-4xl leading-[0.92] tracking-wide text-bone md:text-5xl">
          {title}
        </h1>
        {description ? (
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-smoke">{description}</p>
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
        "portal-panel flex flex-col items-center justify-center px-6 py-10 text-center",
        className,
      )}
    >
      <span className="portal-empty-rings" aria-hidden>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" className="text-crimson">
          <circle cx="12" cy="12" r="8.5" />
          <path d="M12 7.5v4.8l3 1.8" strokeLinecap="round" />
        </svg>
      </span>
      <p className="font-serif text-2xl italic text-bone">{title}</p>
      {children ? (
        <div className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-smoke">{children}</div>
      ) : null}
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
        "portal-panel portal-spotlight-card h-full p-5 transition",
        href ? "portal-panel-lift" : "",
        accent ? "border-crimson/35 bg-crimson/[0.07]" : "",
      )}
    >
      <p className={labelClass}>{label}</p>
      <p className="portal-kpi-value mt-1.5">
        {typeof value === "number" ? (
          <CountUp value={value} />
        ) : /^\d+$/.test(value.trim()) ? (
          <CountUp value={value} />
        ) : (
          value
        )}
      </p>
      {hint ? <p className="mt-2 text-xs leading-relaxed text-smoke">{hint}</p> : null}
    </div>
  );
  if (href) {
    return (
      <Link
        href={href}
        className="block h-full rounded-[1.25rem] transition-transform focus-visible:outline-offset-4"
      >
        {inner}
      </Link>
    );
  }
  return inner;
}
