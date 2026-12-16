import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { updateMemberAction } from "@/actions/members";
import { PortalLoading } from "@/components/portal/chrome";
import { MemberFormFields } from "@/components/portal/member-form-fields";
import { SubmitButton } from "@/components/portal/submit-button";
import {
  btnPrimary,
  btnSecondary,
  Card,
  Flash,
  PageHeading,
} from "@/components/portal/ui";
import { requireRole } from "@/lib/auth";
import { formatDateTime } from "@/lib/dates";
import { ROLE_LABEL } from "@/lib/od";
import { getMemberById, listDomains } from "@/lib/queries";

type Params = Promise<{ id: string }>;
type Search = Promise<{ ok?: string | string[]; error?: string | string[] }>;

export default function EditMemberPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: Search;
}) {
  return (
    <Suspense fallback={<PortalLoading />}>
      <EditMemberInner params={params} searchParams={searchParams} />
    </Suspense>
  );
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function EditMemberInner({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: Search;
}) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  await requireRole("ADMIN");
  if (!UUID_RE.test(id)) notFound();
  const [member, domains] = await Promise.all([getMemberById(id), listDomains()]);
  if (!member) notFound();

  return (
    <div className="space-y-6">
      <PageHeading
        eyebrow="Admin · Member"
        title={member.name}
        description={`${member.email} · ${ROLE_LABEL[member.role]}`}
        actions={
          <Link href="/portal/admin/members" className={btnSecondary}>
            ← All members
          </Link>
        }
      />

      <Flash ok={sp.ok} error={sp.error} />

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <Card>
          <h2 className="font-display text-2xl tracking-wide text-bone">Edit member</h2>
          <p className="mt-1 text-sm leading-relaxed text-smoke">
            Changes apply immediately. Deactivating blocks sign-in and hides the member from new OD
            requests.
          </p>
          <form action={updateMemberAction} className="mt-5 space-y-5">
            <input type="hidden" name="id" value={member.id} />
            <MemberFormFields
              domains={domains}
              requirePassword={false}
              defaults={{
                email: member.email,
                name: member.name,
                role: member.role,
                rollNo: member.rollNo,
                department: member.department,
                classSection: member.classSection,
                yearOfStudy: member.yearOfStudy,
                domainId: member.domainId,
                isActive: member.isActive,
              }}
            />
            <SubmitButton className={btnPrimary} pendingText="Saving member…">
              Save changes
            </SubmitButton>
          </form>
        </Card>

        <Card>
          <h2 className="font-display text-2xl tracking-wide text-bone">Account record</h2>
          <dl className="mt-4 space-y-2.5 text-sm">
            <Row label="Member ID" value={<span className="break-all font-mono text-[10px]">{member.id}</span>} />
            <Row label="Created" value={formatDateTime(member.createdAt)} />
            <Row label="Last sign-in" value={member.lastLoginAt ? formatDateTime(member.lastLoginAt) : "Never"} />
            <Row label="Status" value={member.isActive ? "Active" : "Deactivated"} />
          </dl>
          <p className="mt-4 text-xs leading-relaxed text-smoke-dim">
            Existing OD participants keep their name and roll number as recorded at submission
            time, so historical sheets do not change.
          </p>
        </Card>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-4 border-b border-bone/8 pb-2.5 last:border-b-0 last:pb-0">
      <dt className="shrink-0 text-smoke">{label}</dt>
      <dd className="break-words text-right text-bone-dim">{value}</dd>
    </div>
  );
}
