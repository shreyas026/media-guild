import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { loginAction } from "@/actions/auth";
import { SubmitButton } from "@/components/portal/submit-button";
import { Alert, Field, inputClass } from "@/components/portal/ui";
import { getCurrentUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Sign in — Guild Portal",
  robots: { index: false, follow: false },
};

type LoginSearchParams = Promise<{ error?: string | string[] }>;

export default function LoginPage({ searchParams }: { searchParams: LoginSearchParams }) {
  return (
    <Suspense fallback={<LoginFallback />}>
      <LoginInner searchParams={searchParams} />
    </Suspense>
  );
}

function LoginFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-ink text-bone">
      <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-smoke">Loading…</p>
    </div>
  );
}

async function LoginInner({ searchParams }: { searchParams: LoginSearchParams }) {
  const sp = await searchParams;
  const error = Array.isArray(sp.error) ? sp.error[0] : sp.error;
  const user = await getCurrentUser();
  if (user) redirect("/portal");

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-ink px-4 py-12 text-bone">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-70"
        style={{
          background:
            "radial-gradient(60% 50% at 15% 10%, rgba(204,52,51,0.22), transparent 70%), radial-gradient(50% 45% at 90% 90%, rgba(22,39,69,0.75), transparent 70%)",
        }}
      />
      <div className="relative z-10 w-full max-w-md">
        <div className="mb-6 flex items-center justify-between gap-4">
          <Link href="/" className="inline-flex items-center gap-2 rounded-lg">
            <Image
              src="/brand/media-guild-lockup-bone.png"
              alt="Media Guild"
              width={1200}
              height={1147}
              sizes="120px"
              loading="eager"
              className="h-20 w-auto"
            />
          </Link>
          <Link
            href="/"
            className="font-mono text-[10px] uppercase tracking-[0.18em] text-smoke transition hover:text-bone"
          >
            ← Back to site
          </Link>
        </div>

        <div className="rounded-2xl border border-bone/12 bg-[#0a0d16]/90 p-6 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.95)] backdrop-blur md:p-8">
          <p className="font-mono text-[10px] font-medium uppercase tracking-[0.24em] text-crimson">
            Guild Portal
          </p>
          <h1 className="mt-2 font-display text-4xl leading-none tracking-wide">Sign in</h1>
          <p className="mt-3 text-sm leading-relaxed text-smoke">
            On-duty permissions, approvals, print sheets and records for Media Guild, SIET.
          </p>

          <form action={loginAction} className="mt-6 space-y-4">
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
            <SubmitButton className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-crimson px-4 py-3 text-sm font-semibold text-white transition hover:bg-crimson-deep disabled:cursor-not-allowed disabled:opacity-60" pendingText="Signing in…">
              Sign in to the portal
            </SubmitButton>
          </form>

          <p className="mt-5 text-xs leading-relaxed text-smoke-dim">
            Accounts are issued by the Media Guild admin. If you do not have credentials, contact
            the Guild office bearers.
          </p>
        </div>

        <p className="mt-6 text-center font-mono text-[10px] uppercase tracking-[0.2em] text-smoke-dim">
          Media Guild · Sri Shakthi Institute of Engineering and Technology
        </p>
      </div>
    </div>
  );
}
