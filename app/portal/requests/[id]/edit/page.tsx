import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { updateRequestAction } from "@/actions/requests";
import { PortalLoading } from "@/components/portal/chrome";
import { ParticipantPicker } from "@/components/portal/participant-picker";
import { SubmitButton } from "@/components/portal/submit-button";
import {
  Alert,
  btnPrimary,
  btnSecondary,
  Card,
  Field,
  Flash,
  inputClass,
  PageHeading,
} from "@/components/portal/ui";
import { requireUser } from "@/lib/auth";
import { MAX_OD_DAYS, formatClassYear, todayIST } from "@/lib/dates";
import { getPickerMembers, getRequestDetail } from "@/lib/queries";

type Params = Promise<{ id: string }>;
type Search = Promise<{ error?: string | string[] }>;

export default function EditRequestPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: Search;
}) {
  return (
    <Suspense fallback={<PortalLoading />}>
      <EditRequestInner params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function EditRequestInner({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: Search;
}) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const error = Array.isArray(sp.error) ? sp.error[0] : sp.error;
  const user = await requireUser();
  const detail = await getRequestDetail(id, user);
  if (!detail || !detail.canView) redirect("/portal/requests");
  const { request: req, participants } = detail;

  const canEdit = req.createdById === user.id || user.role === "ADMIN";
  if (!canEdit) {
    redirect(`/portal/requests/${id}?error=${encodeURIComponent("You cannot edit this request.")}`);
  }
  if (req.status !== "RETURNED") {
    redirect(`/portal/requests/${id}?error=${encodeURIComponent("Only returned requests can be edited.")}`);
  }

  const today = todayIST();
  const active = participants.filter((p) => p.status !== "REMOVED");
  const dates = [...new Set(active.flatMap((p) => p.dates))].sort();
  const startDate = dates[0] && dates[0] >= today ? dates[0] : today;
  const endDate = dates[dates.length - 1] && dates[dates.length - 1] >= startDate ? dates[dates.length - 1] : startDate;
  const isMember = user.role === "MEMBER";
  const members = isMember ? [] : await getPickerMembers();
  const initialSelected = active.map((p) => p.memberId);

  return (
    <div className="space-y-6">
      <PageHeading
        eyebrow={`${req.code} · returned`}
        title="Edit and resubmit"
        description="Fix what the approver asked for. Resubmitting restarts domain approval for every participant row."
        actions={
          <Link href={`/portal/requests/${id}`} className={btnSecondary}>
            ← Back to request
          </Link>
        }
      />

      <Flash error={error} />

      {req.returnReason ? (
        <Alert tone="warning">
          <strong className="font-semibold">Approver&apos;s note:</strong> {req.returnReason}
        </Alert>
      ) : null}

      <form action={updateRequestAction} className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <input type="hidden" name="id" value={req.id} />

        <div className="space-y-6">
          <Card className="space-y-4">
            <h2 className="font-display text-2xl tracking-wide text-bone">The work</h2>
            <Field label="Work engaged" htmlFor="work">
              <input
                id="work"
                name="work"
                required
                minLength={3}
                maxLength={160}
                defaultValue={req.work}
                className={inputClass}
              />
            </Field>
            <Field label="Venue / location (optional)" htmlFor="venue">
              <input
                id="venue"
                name="venue"
                maxLength={160}
                defaultValue={req.venue}
                className={inputClass}
              />
            </Field>
            <Field label="Purpose / note (optional)" htmlFor="purpose">
              <textarea
                id="purpose"
                name="purpose"
                rows={3}
                maxLength={600}
                defaultValue={req.purpose}
                className={inputClass}
              />
            </Field>
          </Card>

          <Card className="space-y-4">
            <h2 className="font-display text-2xl tracking-wide text-bone">OD dates</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="From" htmlFor="startDate" hint={`Today or later (IST). Max ${MAX_OD_DAYS} days.`}>
                <input
                  id="startDate"
                  name="startDate"
                  type="date"
                  required
                  min={today}
                  defaultValue={startDate}
                  className={inputClass}
                />
              </Field>
              <Field label="To (inclusive)" htmlFor="endDate">
                <input
                  id="endDate"
                  name="endDate"
                  type="date"
                  required
                  min={today}
                  defaultValue={endDate}
                  className={inputClass}
                />
              </Field>
            </div>
          </Card>

          {!isMember ? (
            <Card className="space-y-3">
              <div>
                <h2 className="font-display text-2xl tracking-wide text-bone">Participants</h2>
                <p className="mt-1 text-sm text-smoke">
                  Add or remove students. Everyone listed here must be approved again.
                </p>
              </div>
              <ParticipantPicker members={members} initialSelected={initialSelected} />
            </Card>
          ) : null}
        </div>

        <div className="space-y-6">
          <Card className="space-y-4">
            <h2 className="font-display text-2xl tracking-wide text-bone">
              {isMember ? "Participant (you)" : "Before you resubmit"}
            </h2>
            {isMember ? (
              <dl className="space-y-2.5 text-sm">
                <div className="flex justify-between gap-3">
                  <dt className="text-smoke">Name</dt>
                  <dd className="text-right font-medium text-bone">{user.name}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-smoke">Roll no.</dt>
                  <dd className="font-mono text-xs text-bone-dim">{user.rollNo ?? "—"}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-smoke">Class / year</dt>
                  <dd className="text-bone-dim">{formatClassYear(user.yearOfStudy, user.classSection)}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-smoke">Domain</dt>
                  <dd className="text-right text-bone-dim">{user.domainName ?? "Not assigned"}</dd>
                </div>
              </dl>
            ) : (
              <ul className="space-y-2 text-sm leading-relaxed text-smoke">
                <li>• Work and date changes apply to every participant.</li>
                <li>• Previous approvals are kept in the audit trail.</li>
                <li>• Each domain bearer is notified again to approve fresh rows.</li>
              </ul>
            )}
            <SubmitButton className={`${btnPrimary} w-full`} pendingText="Resubmitting…">
              Resubmit for approval
            </SubmitButton>
          </Card>
        </div>
      </form>
    </div>
  );
}
