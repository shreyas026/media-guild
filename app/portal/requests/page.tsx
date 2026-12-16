import { Suspense } from "react";
import Link from "next/link";
import { PortalLoading } from "@/components/portal/chrome";
import { RequestTable } from "@/components/portal/request-table";
import {
  btnPrimary,
  Card,
  EmptyState,
  Flash,
  PageHeading,
} from "@/components/portal/ui";
import { requireUser } from "@/lib/auth";
import { STATUS_SHORT } from "@/lib/od";
import { listVisibleRequests } from "@/lib/queries";

type Search = Promise<{
  status?: string | string[];
  ok?: string | string[];
  error?: string | string[];
}>;

const FILTERS = [
  { value: "", label: "All" },
  { value: "PENDING_DOMAIN", label: "Domain review" },
  { value: "PENDING_COORDINATOR", label: "Faculty review" },
  { value: "APPROVED", label: "Approved" },
  { value: "RETURNED", label: "Returned" },
  { value: "CANCELLED", label: "Cancelled" },
];

export default function RequestsPage({ searchParams }: { searchParams: Search }) {
  return (
    <Suspense fallback={<PortalLoading />}>
      <RequestsInner searchParams={searchParams} />
    </Suspense>
  );
}

async function RequestsInner({ searchParams }: { searchParams: Search }) {
  const sp = await searchParams;
  const user = await requireUser();
  const status = Array.isArray(sp.status) ? sp.status[0] : sp.status;
  const activeStatus = status && status in STATUS_SHORT ? status : "";
  const items = await listVisibleRequests(user, { status: activeStatus || undefined });

  const title =
    user.role === "MEMBER"
      ? "My OD requests"
      : user.role === "BEARER"
        ? "OD requests"
        : "All OD requests";

  return (
    <div className="space-y-6">
      <PageHeading
        eyebrow="On-duty"
        title={title}
        description="Requests you raised, participate in, or can approve. Select a reference to open the full trail."
        actions={
          <Link href="/portal/requests/new" className={btnPrimary}>
            + New OD request
          </Link>
        }
      />

      <Flash ok={sp.ok} error={sp.error} />

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((filter) => {
          const active = activeStatus === filter.value;
          const href = filter.value
            ? `/portal/requests?status=${filter.value}`
            : "/portal/requests";
          return (
            <Link
              key={filter.value || "all"}
              href={href}
              className={`rounded-full border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] transition ${
                active
                  ? "border-crimson/60 bg-crimson/15 text-bone"
                  : "border-bone/15 text-smoke hover:border-bone/35 hover:text-bone"
              }`}
            >
              {filter.label}
            </Link>
          );
        })}
      </div>

      <Card>
        {items.length === 0 ? (
          <EmptyState title="Nothing here yet">
            No OD requests match this view.{" "}
            <Link href="/portal/requests/new" className="text-crimson underline underline-offset-4">
              Raise a new request
            </Link>
            .
          </EmptyState>
        ) : (
          <RequestTable items={items} showCreator={user.role !== "MEMBER"} />
        )}
      </Card>
    </div>
  );
}
