import { Suspense } from "react";
import Link from "next/link";
import { PortalLoading } from "@/components/portal/chrome";
import {
  Badge,
  btnSecondary,
  Card,
  EmptyState,
  Flash,
  PageHeading,
} from "@/components/portal/ui";
import { requireRole } from "@/lib/auth";
import { formatDateShort, formatDateTime } from "@/lib/dates";
import { getDomainQueue } from "@/lib/queries";

type Search = Promise<{ ok?: string | string[]; error?: string | string[] }>;

export default function ApprovalsPage({ searchParams }: { searchParams: Search }) {
  return (
    <Suspense fallback={<PortalLoading />}>
      <ApprovalsInner searchParams={searchParams} />
    </Suspense>
  );
}

function dateRange(first: string | null, last: string | null): string {
  if (!first) return "—";
  if (!last || last === first) return formatDateShort(first);
  return `${formatDateShort(first)} – ${formatDateShort(last)}`;
}

async function ApprovalsInner({ searchParams }: { searchParams: Search }) {
  const sp = await searchParams;
  const user = await requireRole("BEARER", "ADMIN");
  const items = await getDomainQueue(user);
  const isAdmin = user.role === "ADMIN";
  const actionable = items.filter((item) => item.myPendingCount > 0);

  return (
    <div className="space-y-6">
      <PageHeading
        eyebrow="On-duty"
        title={isAdmin ? "Domain approval queue" : "Domain approvals"}
        description={
          isAdmin
            ? "Requests still awaiting domain office-bearer approval across every domain. As admin you can approve any row except your own."
            : `Requests with students from ${user.domainName ?? "your domain"} who need your approval. You cannot approve your own OD row.`
        }
      />

      <Flash ok={sp.ok} error={sp.error} />

      {items.length === 0 ? (
        <EmptyState title="Queue is clear">
          Nothing is waiting for {isAdmin ? "domain approval" : "your approval"} right now. New
          requests will also arrive in your notifications.
        </EmptyState>
      ) : (
        <div className="space-y-4">
          {actionable.length === 0 ? (
            <Card>
              <p className="text-sm leading-relaxed text-smoke">
                {isAdmin
                  ? "All pending rows belong to the admin account itself and need faculty or another approver."
                  : "The only pending rows for your domain belong to you. Ask the Faculty In-charge or an admin to approve your row."}
              </p>
            </Card>
          ) : null}
          {items.map((item) => (
            <Card key={item.id} className="space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs tracking-[0.14em] text-crimson">
                      {item.code}
                    </span>
                    {item.myPendingCount > 0 ? (
                      <Badge tone="amber">
                        {item.myPendingCount} row{item.myPendingCount === 1 ? "" : "s"} need you
                      </Badge>
                    ) : (
                      <Badge tone="neutral">Own row pending</Badge>
                    )}
                    {item.includesOwnRow ? <Badge tone="neutral">Includes you</Badge> : null}
                  </div>
                  <h2 className="mt-2 font-display text-2xl tracking-wide text-bone">
                    {item.work}
                  </h2>
                  <p className="mt-1 text-xs text-smoke">
                    Raised by {item.creatorName} · {item.participantCount} student
                    {item.participantCount === 1 ? "" : "s"} ·{" "}
                    {item.venue ? `${item.venue} · ` : ""}
                    {dateRange(item.firstDate, item.lastDate)} · Submitted{" "}
                    {formatDateTime(item.submittedAt)}
                  </p>
                </div>
                <Link href={`/portal/requests/${item.id}`} className={btnSecondary}>
                  {item.myPendingCount > 0 ? "Review & approve →" : "Open request →"}
                </Link>
              </div>
              {item.includesOwnRow && item.myPendingCount > 0 ? (
                <p className="text-xs leading-relaxed text-smoke-dim">
                  Your own OD row is excluded from this approval and will stay pending for the
                  Faculty In-charge or an admin.
                </p>
              ) : null}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
