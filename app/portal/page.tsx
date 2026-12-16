import { Suspense } from "react";
import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { getDashboardCounts, getUnreadCount } from "@/lib/queries";
import { PortalLoading } from "@/components/portal/chrome";
import { RequestTable } from "@/components/portal/request-table";
import {
  btnPrimary,
  btnSecondary,
  Card,
  EmptyState,
  Flash,
  PageHeading,
  StatCard,
} from "@/components/portal/ui";
import { ROLE_LABEL } from "@/lib/od";

type Search = Promise<{ ok?: string | string[]; error?: string | string[] }>;

export default function DashboardPage({ searchParams }: { searchParams: Search }) {
  return (
    <Suspense fallback={<PortalLoading />}>
      <DashboardInner searchParams={searchParams} />
    </Suspense>
  );
}

async function DashboardInner({ searchParams }: { searchParams: Search }) {
  const sp = await searchParams;
  const user = await requireUser();
  const [counts, unread] = await Promise.all([
    getDashboardCounts(user),
    getUnreadCount(user.id),
  ]);
  const recent = counts.visible.slice(0, 5);

  const roleLine =
    user.role === "MEMBER"
      ? "Raise an OD request for yourself and track every approval."
      : user.role === "BEARER"
        ? `Approve OD rows for ${user.domainName ?? "your domain"}.`
        : user.role === "FACULTY"
          ? "Give final approval, print the official sheet and record the Principal's signature."
          : "Manage members, domains and the full OD register.";

  return (
    <div className="space-y-8">
      <PageHeading
        eyebrow={`${ROLE_LABEL[user.role]}${user.domainName ? ` · ${user.domainName}` : ""}`}
        title={`Welcome, ${user.name.split(" ")[0]}`}
        description={roleLine}
        actions={
          <>
            <Link href="/portal/requests/new" className={btnPrimary}>
              + New OD request
            </Link>
            {user.role === "BEARER" ? (
              <Link href="/portal/approvals" className={btnSecondary}>
                Domain approvals
              </Link>
            ) : null}
            {user.role === "FACULTY" || user.role === "ADMIN" ? (
              <Link href="/portal/coordinator" className={btnSecondary}>
                Coordinator queue
              </Link>
            ) : null}
          </>
        }
      />

      <Flash ok={sp.ok} error={sp.error} okTone="info" />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {user.role === "MEMBER" ? (
          <>
            <StatCard
              label="Awaiting approval"
              value={counts.pendingDomain + counts.pendingCoordinator}
              hint="With domain bearer or faculty"
              accent
            />
            <StatCard label="OD approved" value={counts.approved} hint="Granted by faculty" />
            <StatCard label="Returned" value={counts.returned} hint="Needs your changes" />
            <StatCard label="Unread alerts" value={unread} hint="Portal notifications" />
          </>
        ) : null}

        {user.role === "BEARER" ? (
          <>
            <StatCard
              label="Rows awaiting you"
              value={counts.myPendingApprovalRows}
              hint={`Students from ${user.domainName ?? "your domain"}`}
              accent
              href="/portal/approvals"
            />
            <StatCard
              label="Domain review"
              value={counts.pendingDomain}
              hint="Requests in domain stage"
              href="/portal/approvals"
            />
            <StatCard label="OD approved" value={counts.approved} hint="Granted by faculty" />
            <StatCard label="Unread alerts" value={unread} hint="Portal notifications" />
          </>
        ) : null}

        {user.role === "FACULTY" ? (
          <>
            <StatCard
              label="Awaiting final approval"
              value={counts.pendingCoordinator}
              hint="All domain rows approved"
              accent
              href="/portal/coordinator"
            />
            <StatCard
              label="Principal signature due"
              value={counts.awaitingSignature}
              hint="Print, sign and record"
              href="/portal/coordinator"
            />
            <StatCard label="Signed & archived" value={counts.signed} hint="Principal signed" />
            <StatCard label="Total requests" value={counts.total} hint="All time" />
          </>
        ) : null}

        {user.role === "ADMIN" ? (
          <>
            <StatCard
              label="Domain review"
              value={counts.pendingDomain}
              hint="Pending office bearers"
              accent
              href="/portal/approvals"
            />
            <StatCard
              label="Faculty review"
              value={counts.pendingCoordinator}
              hint="Pending final approval"
              href="/portal/coordinator"
            />
            <StatCard
              label="Signature due"
              value={counts.awaitingSignature}
              hint="Principal sign-off pending"
              href="/portal/coordinator"
            />
            <StatCard label="Total requests" value={counts.total} hint="All time" />
          </>
        ) : null}
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.6fr_1fr]">
        <Card>
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="font-display text-2xl tracking-wide text-bone">Recent OD requests</h2>
            <Link
              href="/portal/requests"
              className="font-mono text-[10px] uppercase tracking-[0.18em] text-crimson underline-offset-4 hover:underline"
            >
              View all
            </Link>
          </div>
          {recent.length === 0 ? (
            <EmptyState title="No OD requests yet">
              Start one with the <span className="text-bone">New OD request</span> button. It takes
              under a minute.
            </EmptyState>
          ) : (
            <RequestTable
              items={recent}
              showCreator={user.role !== "MEMBER"}
              compact
            />
          )}
        </Card>

        <div className="space-y-5">
          <Card>
            <h2 className="font-display text-2xl tracking-wide text-bone">How OD works</h2>
            <ol className="mt-4 space-y-3 text-sm leading-relaxed text-smoke">
              <li className="flex gap-3">
                <span className="font-mono text-xs text-crimson">01</span>
                <span>A member or staff raises a request naming the work and OD dates.</span>
              </li>
              <li className="flex gap-3">
                <span className="font-mono text-xs text-crimson">02</span>
                <span>Each student&apos;s domain office bearer approves their row.</span>
              </li>
              <li className="flex gap-3">
                <span className="font-mono text-xs text-crimson">03</span>
                <span>The Faculty In-charge gives the final approval and OD is granted.</span>
              </li>
              <li className="flex gap-3">
                <span className="font-mono text-xs text-crimson">04</span>
                <span>
                  The sheet is printed. If flagged, the Principal signs it and faculty records it
                  here.
                </span>
              </li>
            </ol>
          </Card>

          {user.role === "ADMIN" ? (
            <Card>
              <h2 className="font-display text-2xl tracking-wide text-bone">Admin shortcuts</h2>
              <div className="mt-4 flex flex-col gap-2">
                <Link href="/portal/admin/members" className={btnSecondary}>
                  Manage members
                </Link>
                <Link href="/portal/admin/domains" className={btnSecondary}>
                  Manage domains
                </Link>
                <Link href="/portal/records" className={btnSecondary}>
                  Open OD register
                </Link>
              </div>
            </Card>
          ) : null}

          <Card>
            <h2 className="font-display text-2xl tracking-wide text-bone">Signed in as</h2>
            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between gap-3">
                <dt className="text-smoke">Email</dt>
                <dd className="truncate text-bone-dim">{user.email}</dd>
              </div>
              {user.rollNo ? (
                <div className="flex justify-between gap-3">
                  <dt className="text-smoke">Roll no.</dt>
                  <dd className="font-mono text-xs text-bone-dim">{user.rollNo}</dd>
                </div>
              ) : null}
              {user.classSection ? (
                <div className="flex justify-between gap-3">
                  <dt className="text-smoke">Class / year</dt>
                  <dd className="text-bone-dim">
                    {user.classSection} / {user.yearOfStudy}
                  </dd>
                </div>
              ) : null}
              <div className="flex justify-between gap-3">
                <dt className="text-smoke">Role</dt>
                <dd className="text-bone-dim">{ROLE_LABEL[user.role]}</dd>
              </div>
            </dl>
          </Card>
        </div>
      </div>
    </div>
  );
}
