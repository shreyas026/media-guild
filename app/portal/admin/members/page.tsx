import { Suspense } from "react";
import Link from "next/link";
import { createMemberAction } from "@/actions/members";
import { PortalLoading } from "@/components/portal/chrome";
import { MemberFormFields } from "@/components/portal/member-form-fields";
import { SubmitButton } from "@/components/portal/submit-button";
import {
  Badge,
  btnPrimary,
  Card,
  EmptyState,
  Flash,
  inputClass,
  PageHeading,
} from "@/components/portal/ui";
import { requireRole } from "@/lib/auth";
import { formatDateTime } from "@/lib/dates";
import { ROLE_LABEL } from "@/lib/od";
import { listDomains, listMembersWithDomains } from "@/lib/queries";

type Search = Promise<{
  q?: string | string[];
  ok?: string | string[];
  error?: string | string[];
}>;

export default function AdminMembersPage({ searchParams }: { searchParams: Search }) {
  return (
    <Suspense fallback={<PortalLoading />}>
      <AdminMembersInner searchParams={searchParams} />
    </Suspense>
  );
}

async function AdminMembersInner({ searchParams }: { searchParams: Search }) {
  const sp = await searchParams;
  const admin = await requireRole("ADMIN");
  const [members, domains] = await Promise.all([listMembersWithDomains(), listDomains()]);
  const qRaw = Array.isArray(sp.q) ? sp.q[0] : sp.q;
  const q = (qRaw ?? "").trim().toLowerCase();

  const filtered = q
    ? members.filter(({ user, domainName }) =>
        [user.name, user.email, user.rollNo ?? "", user.department, domainName ?? "", user.role]
          .join(" ")
          .toLowerCase()
          .includes(q),
      )
    : members;

  const activeCount = members.filter((m) => m.user.isActive).length;
  const studentCount = members.filter((m) => m.user.role === "MEMBER").length;

  return (
    <div className="space-y-6">
      <PageHeading
        eyebrow="Admin"
        title="Members"
        description="Issue portal accounts, set domains and roles, reset passwords and deactivate members who have left the Guild."
        actions={
          <Link href="/portal/admin/domains" className="inline-flex items-center justify-center rounded-lg border border-bone/20 bg-white/[0.03] px-4 py-2.5 text-sm font-medium text-bone transition hover:border-bone/40 hover:bg-white/[0.06]">
            Manage domains
          </Link>
        }
      />

      <Flash ok={sp.ok} error={sp.error} />

      <div className="flex flex-wrap items-center gap-3 font-mono text-[10px] uppercase tracking-[0.14em] text-smoke">
        <span>{members.length} accounts</span>
        <span className="text-smoke-dim">·</span>
        <span>{activeCount} active</span>
        <span className="text-smoke-dim">·</span>
        <span>{studentCount} student members</span>
      </div>

      <Card>
        <form method="get" action="/portal/admin/members" className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex-1">
            <label htmlFor="member-q" className="mb-1.5 block font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-smoke">
              Search members
            </label>
            <input
              id="member-q"
              name="q"
              type="search"
              defaultValue={qRaw ?? ""}
              placeholder="Name, email, roll number, domain or role…"
              className={inputClass}
            />
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              className="inline-flex items-center justify-center rounded-lg bg-crimson px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-crimson-deep"
            >
              Search
            </button>
            {q ? (
              <Link
                href="/portal/admin/members"
                className="inline-flex items-center justify-center rounded-lg border border-bone/20 bg-white/[0.03] px-4 py-2.5 text-sm font-medium text-bone transition hover:border-bone/40"
              >
                Reset
              </Link>
            ) : null}
          </div>
        </form>
      </Card>

      <Card>
        {filtered.length === 0 ? (
          <EmptyState title="No members match">
            Try another search or add a new member below.
          </EmptyState>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead>
                <tr className="font-mono text-[10px] uppercase tracking-[0.16em] text-smoke">
                  <th className="pb-3 pr-4 font-medium">Member</th>
                  <th className="pb-3 pr-4 font-medium">Role</th>
                  <th className="pb-3 pr-4 font-medium">Roll no.</th>
                  <th className="pb-3 pr-4 font-medium">Class / year</th>
                  <th className="pb-3 pr-4 font-medium">Domain</th>
                  <th className="pb-3 pr-4 font-medium">Status</th>
                  <th className="pb-3 pr-4 font-medium">Last sign-in</th>
                  <th className="pb-3 font-medium" />
                </tr>
              </thead>
              <tbody>
                {filtered.map(({ user, domainName }) => (
                  <tr key={user.id} className="border-t border-bone/10 align-top">
                    <td className="py-3 pr-4">
                      <p className="font-medium text-bone">
                        {user.name}
                        {user.id === admin.id ? (
                          <span className="ml-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-crimson">
                            You
                          </span>
                        ) : null}
                      </p>
                      <p className="mt-0.5 break-all text-xs text-smoke">{user.email}</p>
                    </td>
                    <td className="py-3 pr-4 text-xs text-bone-dim">{ROLE_LABEL[user.role]}</td>
                    <td className="whitespace-nowrap py-3 pr-4 font-mono text-xs text-bone-dim">
                      {user.rollNo ?? "—"}
                    </td>
                    <td className="whitespace-nowrap py-3 pr-4 text-xs text-bone-dim">
                      {user.classSection ? `${user.classSection} / ${user.yearOfStudy}` : "—"}
                    </td>
                    <td className="py-3 pr-4 text-xs text-bone-dim">{domainName ?? "—"}</td>
                    <td className="py-3 pr-4">
                      <Badge tone={user.isActive ? "green" : "red"}>
                        {user.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </td>
                    <td className="whitespace-nowrap py-3 pr-4 font-mono text-[11px] text-smoke">
                      {user.lastLoginAt ? formatDateTime(user.lastLoginAt) : "Never"}
                    </td>
                    <td className="py-3">
                      <Link
                        href={`/portal/admin/members/${user.id}`}
                        className="inline-flex items-center justify-center rounded-md border border-bone/20 bg-white/[0.03] px-2.5 py-1.5 text-xs font-medium text-bone transition hover:border-bone/40 hover:bg-white/[0.06]"
                      >
                        Edit
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Card>
        <h2 className="font-display text-2xl tracking-wide text-bone">Add a member</h2>
        <p className="mt-1 text-sm leading-relaxed text-smoke">
          Create an account with a starting password. Student fields (roll number, department,
          class, year) are required for the Member role. Office bearers also need a domain.
        </p>
        <form action={createMemberAction} className="mt-5 space-y-5">
          <MemberFormFields domains={domains} requirePassword />
          <SubmitButton className={btnPrimary} pendingText="Creating member…">
            Create member
          </SubmitButton>
        </form>
      </Card>
    </div>
  );
}
