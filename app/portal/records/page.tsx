import { Suspense } from "react";
import Link from "next/link";
import { PortalLoading } from "@/components/portal/chrome";
import { RequestTable } from "@/components/portal/request-table";
import {
  btnPrimary,
  btnSecondary,
  Card,
  EmptyState,
  Flash,
  inputClass,
  labelClass,
  PageHeading,
  StatCard,
} from "@/components/portal/ui";
import { requireRole } from "@/lib/auth";
import { STATUS_SHORT } from "@/lib/od";
import { getApprovedRequestsForRecords } from "@/lib/queries";

type Search = Promise<{
  status?: string | string[];
  q?: string | string[];
  ok?: string | string[];
  error?: string | string[];
}>;

export default function RecordsPage({ searchParams }: { searchParams: Search }) {
  return (
    <Suspense fallback={<PortalLoading />}>
      <RecordsInner searchParams={searchParams} />
    </Suspense>
  );
}

async function RecordsInner({ searchParams }: { searchParams: Search }) {
  const sp = await searchParams;
  await requireRole("FACULTY", "ADMIN");
  const statusRaw = Array.isArray(sp.status) ? sp.status[0] : sp.status;
  const status = statusRaw && statusRaw in STATUS_SHORT ? statusRaw : "";
  const qRaw = Array.isArray(sp.q) ? sp.q[0] : sp.q;
  const q = (qRaw ?? "").trim().slice(0, 100);

  const items = await getApprovedRequestsForRecords({
    status: status || undefined,
    q: q || undefined,
  });

  const exportParams = new URLSearchParams();
  if (status) exportParams.set("status", status);
  if (q) exportParams.set("q", q);
  const exportHref = `/portal/records/export${exportParams.size ? `?${exportParams.toString()}` : ""}`;

  const filters = [
    { value: "", label: "All statuses" },
    { value: "APPROVED", label: "Approved" },
    { value: "PENDING_DOMAIN", label: "Domain review" },
    { value: "PENDING_COORDINATOR", label: "Faculty review" },
    { value: "RETURNED", label: "Returned" },
    { value: "REJECTED", label: "Rejected" },
    { value: "CANCELLED", label: "Cancelled" },
  ];

  const approved = items.filter((i) => i.status === "APPROVED");
  const signed = items.filter((i) => i.signatureState === "SIGNED");
  const due = approved.filter((i) => i.signatureState === "REQUIRED");

  return (
    <div className="space-y-6">
      <PageHeading
        eyebrow="On-duty · Register"
        title="OD register"
        description="Every OD request ever raised, searchable by reference, work or requester. Export the filtered view as CSV for office records."
        actions={
          <a href={exportHref} className={btnPrimary}>
            Export CSV ↓
          </a>
        }
      />

      <Flash ok={sp.ok} error={sp.error} />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard label="Matching requests" value={items.length} hint="Current filter" />
        <StatCard label="Approved" value={approved.length} hint="OD granted" />
        <StatCard label="Signature due" value={due.length} hint="Principal sign-off pending" />
        <StatCard label="Signed & archived" value={signed.length} hint="Physically signed" />
      </div>

      <Card>
        <form method="get" action="/portal/records" className="grid gap-3 md:grid-cols-[1.6fr_1fr_auto] md:items-end">
          <div>
            <label htmlFor="record-q" className={labelClass}>
              Search
            </label>
            <input
              id="record-q"
              name="q"
              type="search"
              defaultValue={q}
              placeholder="Reference, work or requester name…"
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="record-status" className={labelClass}>
              Status
            </label>
            <select
              id="record-status"
              name="status"
              defaultValue={status}
              className={`${inputClass} [&>option]:bg-[#0d1220]`}
            >
              {filters.map((f) => (
                <option key={f.value || "all"} value={f.value}>
                  {f.label}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="submit"
              className="inline-flex items-center justify-center rounded-lg bg-crimson px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-crimson-deep"
            >
              Apply
            </button>
            {status || q ? (
              <Link href="/portal/records" className={btnSecondary}>
                Reset
              </Link>
            ) : null}
          </div>
        </form>
      </Card>

      <Card>
        {items.length === 0 ? (
          <EmptyState title="No requests match">
            Try a different search or reset the status filter.
          </EmptyState>
        ) : (
          <RequestTable items={items} showCreator />
        )}
      </Card>

      <p className="text-xs leading-relaxed text-smoke-dim">
        CSV export contains one row per participant with roll number, class, domain and OD dates.
        Print sheets are available from each approved request.
      </p>
    </div>
  );
}
