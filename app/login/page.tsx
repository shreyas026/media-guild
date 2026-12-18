import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowUpRight,
  ClipboardCheck,
  FileText,
  Printer,
  ShieldCheck,
} from "lucide-react";
import { loginAction } from "@/actions/auth";
import { PortalAmbient } from "@/components/portal/ambient";
import { SubmitButton } from "@/components/portal/submit-button";
import { Alert, Field, btnPrimary, inputClass } from "@/components/portal/ui";
import { getCurrentUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Sign in — Guild Operations Studio",
  robots: { index: false, follow: false },
};

type LoginSearchParams = Promise<{ error?: string | string[] }>;

const FEATURES = [
  { label: "Domain approvals", icon: ClipboardCheck },
  { label: "Faculty sign-off", icon: ShieldCheck },
  { label: "OD register", icon: FileText },
  { label: "Print sheet", icon: Printer },
] as const;

export default function LoginPage({ searchParams }: { searchParams: LoginSearchParams }) {
  return (
    <Suspense fallback={<LoginFallback />}>
      <LoginInner searchParams={searchParams} />
    </Suspense>
  );
}

function LoginFallback() {
  return (
    <div className="portal-root flex min-h-screen items-center justify-center text-bone">
      <PortalAmbient variant="login" />
      <p className="relative z-10 font-mono text-[10px] uppercase tracking-[0.24em] text-smoke">
        Opening the studio…
      </p>
    </div>
  );
}

async function LoginInner({ searchParams }: { searchParams: LoginSearchParams }) {
  const sp = await searchParams;
  const error = Array.isArray(sp.error) ? sp.error[0] : sp.error;
  const user = await getCurrentUser();
  if (user) redirect("/portal");

  return (
    <div className="portal-root flex min-h-screen flex-col text-bone">
      <PortalAmbient variant="login" />

      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
        <header className="mb-6 flex items-center justify-between gap-4 lg:mb-9">
          <Link
            href="/"
            className="inline-flex items-center rounded-xl transition-opacity hover:opacity-85"
          >
            <Image
              src="/brand/media-guild-lockup-bone.png"
              alt="Media Guild"
              width={1200}
              height={1147}
              sizes="56px"
              loading="eager"
              priority
              className="h-12 w-auto sm:h-14"
            />
          </Link>
          <Link
            href="/"
            className="group inline-flex items-center gap-1.5 rounded-lg font-mono text-[10px] uppercase tracking-[0.2em] text-smoke transition hover:text-bone"
          >
            Back to site
            <ArrowUpRight
              className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
          </Link>
        </header>

        <main className="grid flex-1 items-center gap-6 lg:grid-cols-[1.08fr_0.92fr] lg:gap-8">
          <section className="portal-login-stage portal-reveal">
            <span className="portal-login-watermark" aria-hidden="true">
              MG
            </span>
            <span className="portal-login-scan" aria-hidden="true" />

            <div className="relative flex items-center gap-2.5">
              <span className="portal-pulse-dot" aria-hidden="true" />
              <p className="font-mono text-[10px] font-medium uppercase tracking-[0.24em] text-crimson">
                Guild Operations Studio
              </p>
            </div>

            <div className="relative max-w-[34rem] py-8 lg:py-10">
              <h1 className="portal-login-title text-bone">
                On duty,
                <br />
                <span className="portal-shimmer-text">on record.</span>
              </h1>
              <p className="mt-5 max-w-[42ch] text-sm leading-relaxed text-smoke md:text-[0.95rem]">
                The Media Guild&apos;s working desk for on-duty permissions — from domain
                approval to the Principal&apos;s signature and the printed register.
              </p>
              <div className="mt-6 flex flex-wrap gap-2">
                {FEATURES.map(({ label, icon: Icon }) => (
                  <span key={label} className="portal-login-chip">
                    <Icon className="size-3.5 text-crimson" aria-hidden="true" />
                    {label}
                  </span>
                ))}
              </div>
            </div>

            <div className="relative flex flex-wrap items-center justify-between gap-2 border-t border-bone/10 pt-4 font-mono text-[9px] uppercase tracking-[0.18em] text-smoke-dim">
              <span>7 domains · one register</span>
              <span>Media Guild · SIET</span>
            </div>
          </section>

          <section
            className="portal-login-card portal-reveal p-6 sm:p-8 md:p-9"
            style={{ animationDelay: "110ms" }}
          >
            <p className="flex items-center font-mono text-[10px] font-medium uppercase tracking-[0.24em] text-smoke">
              <span className="portal-eyebrow-dot" aria-hidden="true" />
              <span className="text-crimson">Guild Portal</span>
            </p>
            <h2 className="mt-3 font-display text-5xl leading-[0.9] tracking-wide text-bone">
              Sign in
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-smoke">
              On-duty permissions, approvals, print sheets and records for Media Guild, SIET.
            </p>

            <form action={loginAction} className="mt-7 space-y-4">
              {error ? <Alert tone="error">{error}</Alert> : null}
              <Field label="Email" htmlFor="email">
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  placeholder="you@srishakthi.ac.in"
                  className={inputClass}
                />
              </Field>
              <Field label="Password" htmlFor="password">
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  className={inputClass}
                />
              </Field>
              <SubmitButton
                className={`${btnPrimary} w-full py-3`}
                pendingText="Opening the studio…"
              >
                Sign in to the portal
              </SubmitButton>
            </form>

            <div className="mt-6 flex items-start gap-2.5 border-t border-bone/10 pt-4">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-crimson" aria-hidden="true" />
              <p className="text-xs leading-relaxed text-smoke-dim">
                Accounts are issued by the Media Guild admin. If you do not have credentials,
                contact the Guild office bearers.
              </p>
            </div>
          </section>
        </main>

        <footer className="mt-8 flex flex-wrap items-center justify-between gap-2 border-t border-bone/[0.07] pt-4 font-mono text-[9px] uppercase tracking-[0.2em] text-smoke-dim">
          <span>Media Guild · Sri Shakthi Institute of Engineering and Technology</span>
          <span>Guild Operations Studio</span>
        </footer>
      </div>
    </div>
  );
}
