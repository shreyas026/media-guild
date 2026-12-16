import { Suspense } from "react";
import Link from "next/link";
import { createDomainAction } from "@/actions/members";
import { PortalLoading } from "@/components/portal/chrome";
import { SubmitButton } from "@/components/portal/submit-button";
import {
  btnPrimary,
  btnSecondary,
  Card,
  Field,
  Flash,
  inputClass,
  PageHeading,
} from "@/components/portal/ui";
import { requireRole } from "@/lib/auth";
import { listDomainsWithCounts } from "@/lib/queries";

type Search = Promise<{ ok?: string | string[]; error?: string | string[] }>;

export default function AdminDomainsPage({ searchParams }: { searchParams: Search }) {
  return (
    <Suspense fallback={<PortalLoading />}>
      <AdminDomainsInner searchParams={searchParams} />
    </Suspense>
  );
}

async function AdminDomainsInner({ searchParams }: { searchParams: Search }) {
  const sp = await searchParams;
  await requireRole("ADMIN");
  const rows = await listDomainsWithCounts();

  return (
    <div className="space-y-6">
      <PageHeading
        eyebrow="Admin"
        title="Domains"
        description="Guild practice areas. Each student belongs to one domain, and that domain's office bearer approves their OD rows."
        actions={
          <Link href="/portal/admin/members" className={btnSecondary}>
            ← Members
          </Link>
        }
      />

      <Flash ok={sp.ok} error={sp.error} />

      <div className="grid gap-4 md:grid-cols-2">
        {rows.map(({ domain, memberCount, bearerNames }) => (
          <Card key={domain.id} className="flex flex-col gap-3">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-crimson">
                {domain.slug}
              </p>
              <h2 className="mt-1 font-display text-2xl tracking-wide text-bone">
                {domain.name}
              </h2>
              {domain.description ? (
                <p className="mt-1.5 text-sm leading-relaxed text-smoke">{domain.description}</p>
              ) : null}
            </div>
            <dl className="grid grid-cols-2 gap-3 border-t border-bone/10 pt-3 text-xs">
              <div>
                <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-smoke-dim">
                  Members
                </dt>
                <dd className="mt-1 text-sm text-bone">{memberCount}</dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-smoke-dim">
                  Office bearer{bearerNames ? "s" : ""}
                </dt>
                <dd className="mt-1 text-sm text-bone-dim">{bearerNames ?? "Not assigned"}</dd>
              </div>
            </dl>
          </Card>
        ))}
      </div>

      <Card>
        <h2 className="font-display text-2xl tracking-wide text-bone">Add a domain</h2>
        <p className="mt-1 text-sm leading-relaxed text-smoke">
          New domains appear immediately in member forms and can have office bearers assigned from
          the Members page.
        </p>
        <form action={createDomainAction} className="mt-5 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Name" htmlFor="domain-name">
              <input
                id="domain-name"
                name="name"
                required
                minLength={2}
                maxLength={80}
                placeholder="Animation & VFX"
                className={inputClass}
              />
            </Field>
            <Field label="Slug (optional)" htmlFor="domain-slug" hint="Lowercase letters, numbers and hyphens. Generated from the name if left blank.">
              <input
                id="domain-slug"
                name="slug"
                maxLength={60}
                placeholder="animation-vfx"
                className={`${inputClass} font-mono`}
              />
            </Field>
          </div>
          <Field label="Description (optional)" htmlFor="domain-description">
            <textarea
              id="domain-description"
              name="description"
              rows={2}
              maxLength={300}
              placeholder="What this practice area covers."
              className={inputClass}
            />
          </Field>
          <SubmitButton className={btnPrimary} pendingText="Adding domain…">
            Add domain
          </SubmitButton>
        </form>
      </Card>
    </div>
  );
}
