import { Suspense } from "react";
import Link from "next/link";
import { PortalLoading } from "@/components/portal/chrome";
import { RequestTable } from "@/components/portal/request-table";
import {
  btnSecondary,
  btnSmall,
  Card,
  EmptyState,
  Flash,
  PageHeading,
  SignatureBadge,
  StatusBadge,
} from "@/components/portal/ui";
import { requireRole } from "@/lib/auth";
import { formatDateShort } from "@/lib/dates";
import { listVisibleRequests } from "@/lib/queries";

type Search = Promise<{ ok?: string | string[]; error?: string | string[] }>;

export default function CoordinatorPage({ searchParams }: { searchParams: Search }) {
  return (
    <Suspense fallback={<PortalLoading />}>
      <CoordinatorInner searchParams={searchParams} />
    </Suspense>
  );
}

function dateRange(first: string | null, last: string | null): string {
  if (!first) return "—";
  if (!last || last === first) return formatDateShort(first);
  return `${formatDateShort(first)} – ${formatDateShort(last)}`;
}

async function CoordinatorInner({ searchParams }: { searchParams: Search }) {
  const sp = await searchParams;
  const user = await requireRole("FACULTY", "ADMIN");
  const all = await listVisibleRequests(user);
  const queue = all.filter((r) => r.status === "PENDING_COORDINATOR");
  const signatureDue = all.filter(
    (r) => r.status === "APPROVED" && r.signatureState === "REQUIRED",
  );
  const approved = all.filter((r) => r.status === "APPROVED");

  return (
    <div className="space-y-8">
      <PageHeading
        eyebrow="On-duty · Faculty In-charge"
        title="Coordinator queue"
        description="Give final approval once every domain row is signed off, print the official sheet, and record the Principal's signature where it is required."
      />

      <Flash ok={sp.ok} error={sp.error} />

      <section className="space-y-3">
        <div>
          <h2 className="font-display text-2xl tracking-wide text-bone">Awaiting final approval</h2>
          <p className="mt-1 text-sm text-smoke">
            Every student row on these requests has domain approval. {queue.length} waiting.
          </p>
        </div>
        {queue.length === 0 ? (
          <EmptyState title="Nothing waiting for final approval" />
        ) : (
          <div className="space-y-4">
            {queue.map((item) => (
              <Card key={item.id} className="space-y-4 border-sky-400/20">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs tracking-[0.14em] text-crimson">
                        {item.code}
                      </span>
                      <StatusBadge status={item.status} />
                      {item.signatureState === "REQUIRED" ? (
                        <SignatureBadge state="REQUIRED" status="APPROVED" />
                      ) : null}
                    </div>
                    <h3 className="mt-2 font-display text-2xl tracking-wide text-bone">
                      {item.work}
                    </h3>
                    <p className="mt-1 text-xs text-smoke">
                      Raised by {item.creatorName} · {item.participantCount} student
                      {item.participantCount === 1 ? "" : "s"} ·{" "}
                      {item.venue ? `${item.venue} · ` : ""}
                      {dateRange(item.firstDate, item.lastDate)}
                    </p>
                  </div>
                  <Link href={`/portal/requests/${item.id}`} className={`${btnSecondary} shrink-0`}>
                    Review & decide →
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-3">
        <div>
          <h2 className="font-display text-2xl tracking-wide text-bone">
            Principal signature due
          </h2>
          <p className="mt-1 text-sm text-smoke">
            Approved ODs flagged essential. Print the sheet, get it signed, then record it.
          </p>
        </div>
        {signatureDue.length === 0 ? (
          <EmptyState title="No signatures pending" />
        ) : (
          <div className="space-y-4">
            {signatureDue.map((item) => (
              <Card key={item.id} className="space-y-4 border-crimson/25">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs tracking-[0.14em] text-crimson">
                        {item.code}
                      </span>
                      <StatusBadge status={item.status} />
                      <SignatureBadge state={item.signatureState} />
                    </div>
                    <h3 className="mt-2 font-display text-2xl tracking-wide text-bone">
                      {item.work}
                    </h3>
                    <p className="mt-1 text-xs text-smoke">
                      {item.participantCount} student{item.participantCount === 1 ? "" : "s"} ·{" "}
                      {dateRange(item.firstDate, item.lastDate)}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <Link
                      href={`/print/od/${item.id}`}
                      target="_blank"
                      rel="noreferrer"
                      className={btnSmall}
                    >
                      Print sheet ↗
                    </Link>
                    <Link href={`/portal/requests/${item.id}`} className={btnSecondary}>
                      Record signature →
                    </Link>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-3">
        <div>
          <h2 className="font-display text-2xl tracking-wide text-bone">Approved ODs</h2>
          <p className="mt-1 text-sm text-smoke">
            Every granted OD, including sheets already signed and archived.
          </p>
        </div>
        <Card>
          {approved.length === 0 ? (
            <EmptyState title="No approved ODs yet" />
          ) : (
            <RequestTable items={approved} showCreator />
          )}
        </Card>
      </section>
    </div>
  );
}
