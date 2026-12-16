import { Suspense } from "react";
import Link from "next/link";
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
import { createRequestAction } from "@/actions/requests";
import { requireUser } from "@/lib/auth";
import { MAX_OD_DAYS, formatClassYear, todayIST } from "@/lib/dates";
import { getPickerMembers } from "@/lib/queries";

type Search = Promise<{ error?: string | string[]; ok?: string | string[] }>;

export default function NewRequestPage({ searchParams }: { searchParams: Search }) {
  return (
    <Suspense fallback={<PortalLoading />}>
      <NewRequestInner searchParams={searchParams} />
    </Suspense>
  );
}

async function NewRequestInner({ searchParams }: { searchParams: Search }) {
  const sp = await searchParams;
  const error = Array.isArray(sp.error) ? sp.error[0] : sp.error;
  const user = await requireUser();
  const today = todayIST();
  const isMember = user.role === "MEMBER";
  const members = isMember ? [] : await getPickerMembers();
  const memberMissingDetails = isMember && (!user.domainId || !user.rollNo);

  return (
    <div className="space-y-6">
      <PageHeading
        eyebrow="On-duty"
        title="New OD request"
        description={
          isMember
            ? "This request includes you as the only participant. A domain office bearer and then the Faculty In-charge will review it."
            : "Raise a group request for one or more students. Each student's own domain office bearer approves their row."
        }
        actions={
          <Link href="/portal/requests" className={btnSecondary}>
            ← Back to requests
          </Link>
        }
      />

      <Flash error={error} />

      {memberMissingDetails ? (
        <Alert tone="warning">
          Your profile is missing a roll number or domain. Ask the Guild admin to complete your
          member record before raising an OD request.
        </Alert>
      ) : null}

      <form action={createRequestAction} className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          <Card className="space-y-4">
            <h2 className="font-display text-2xl tracking-wide text-bone">The work</h2>
            <Field
              label="Work engaged"
              htmlFor="work"
              hint="This prints in the official form's Work Engaged column, e.g. “MG Orientation Shoot”."
            >
              <input
                id="work"
                name="work"
                required
                minLength={3}
                maxLength={160}
                placeholder="MG Orientation Shoot"
                className={inputClass}
              />
            </Field>
            <Field label="Venue / location (optional)" htmlFor="venue">
              <input
                id="venue"
                name="venue"
                maxLength={160}
                placeholder="SIET campus, Coimbatore"
                className={inputClass}
              />
            </Field>
            <Field
              label="Purpose / note (optional)"
              htmlFor="purpose"
              hint="Anything the approvers should know about this OD."
            >
              <textarea
                id="purpose"
                name="purpose"
                rows={3}
                maxLength={600}
                placeholder="Media coverage for the event"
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
                  defaultValue={today}
                  className={inputClass}
                />
              </Field>
              <Field label="To (inclusive)" htmlFor="endDate" hint="Single-day OD: choose the same date.">
                <input
                  id="endDate"
                  name="endDate"
                  type="date"
                  required
                  min={today}
                  defaultValue={today}
                  className={inputClass}
                />
              </Field>
            </div>
            <p className="text-xs leading-relaxed text-smoke-dim">
              The official form prints as DD/MM/YYYY. Past dates are not accepted — apply for today
              or a future date.
            </p>
          </Card>

          {!isMember ? (
            <Card className="space-y-3">
              <div>
                <h2 className="font-display text-2xl tracking-wide text-bone">Participants</h2>
                <p className="mt-1 text-sm text-smoke">
                  Pick every student going on OD. Students are grouped by their Guild domain so
                  each domain bearer sees the right rows.
                </p>
              </div>
              <ParticipantPicker members={members} />
            </Card>
          ) : null}
        </div>

        <div className="space-y-6">
          <Card className="space-y-4">
            <h2 className="font-display text-2xl tracking-wide text-bone">
              {isMember ? "Participant (you)" : "Summary"}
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
                  <dt className="text-smoke">Department</dt>
                  <dd className="text-bone-dim">{user.department || "—"}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-smoke">Domain</dt>
                  <dd className="text-right text-bone-dim">{user.domainName ?? "Not assigned"}</dd>
                </div>
              </dl>
            ) : (
              <ul className="space-y-2 text-sm leading-relaxed text-smoke">
                <li>1. Select students from the list.</li>
                <li>2. Each domain bearer approves only their domain&apos;s rows.</li>
                <li>3. When all rows are approved, the Faculty In-charge gets the final say.</li>
                <li>4. Every participant is notified when OD is granted.</li>
              </ul>
            )}

            <label className="flex items-start gap-2.5 rounded-lg border border-bone/10 bg-white/[0.02] p-3 text-xs leading-relaxed text-smoke">
              <input type="checkbox" required className="mt-0.5 size-4 accent-[#ea0049]" />
              <span>
                I confirm these OD dates are for Media Guild work and the details are accurate.
              </span>
            </label>

            <SubmitButton
              className={`${btnPrimary} w-full`}
              pendingText="Submitting request…"
            >
              Submit for approval
            </SubmitButton>
            <p className="text-center text-xs text-smoke-dim">
              You will be able to cancel while it is pending.
            </p>
          </Card>
        </div>
      </form>
    </div>
  );
}
