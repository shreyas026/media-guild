import { Suspense, type ReactNode } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  approveDomainRowsAction,
  cancelRequestAction,
  facultyApproveAction,
  flagPrincipalAction,
  markSignedAction,
  returnRequestAction,
} from "@/actions/requests";
import { PortalLoading } from "@/components/portal/chrome";
import { SubmitButton } from "@/components/portal/submit-button";
import {
  Alert,
  Badge,
  btnDanger,
  btnPrimary,
  btnSecondary,
  Card,
  Flash,
  inputClass,
  labelClass,
  SignatureBadge,
  StatusBadge,
} from "@/components/portal/ui";
import { requireUser } from "@/lib/auth";
import { cn } from "@/lib/cn";
import {
  formatClassYear,
  formatDateList,
  formatDateTime,
} from "@/lib/dates";
import {
  ACTION_LABEL,
  PARTICIPANT_STATUS_LABEL,
  ROLE_LABEL,
  SIGNATURE_LABEL,
  STAGE_LABEL,
  isBearerRole,
  isStaffRole,
} from "@/lib/od";
import { getRequestDetail } from "@/lib/queries";

type Params = Promise<{ id: string }>;
type Search = Promise<{ ok?: string | string[]; error?: string | string[] }>;

export default function RequestDetailPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: Search;
}) {
  return (
    <Suspense fallback={<PortalLoading />}>
      <RequestDetailInner params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function RequestDetailInner({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: Search;
}) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const user = await requireUser();
  const detail = await getRequestDetail(id, user);
  if (!detail || !detail.canView) notFound();

  const { request: req, participants, approvals } = detail;
  const active = participants.filter((p) => p.status !== "REMOVED");
  const pendingRows = active.filter((p) => p.status === "PENDING");
  const uniqueDates = [...new Set(active.flatMap((p) => p.dates))].sort();

  const isStaff = isStaffRole(user.role);
  const isAdmin = user.role === "ADMIN";
  const isCreator = req.createdById === user.id;
  const isBearer = isBearerRole(user.role);
  const hasDomainRows =
    isBearer && user.domainId ? participants.some((p) => p.domainId === user.domainId) : false;
  const holderPendingRows =
    isBearer && user.domainId
      ? pendingRows.filter((p) => p.domainId === user.domainId)
      : [];
  const myRowPending = pendingRows.some((p) => p.memberId === user.id);

  const canApproveDomain =
    req.status === "PENDING_DOMAIN" &&
    (isAdmin || (isBearer && holderPendingRows.length > 0));
  const approvableCount = isAdmin
    ? pendingRows.filter((p) => p.memberId !== user.id).length
    : holderPendingRows.filter((p) => p.memberId !== user.id).length;
  const canFlag =
    (isStaff || (isBearer && hasDomainRows)) &&
    req.signatureState !== "SIGNED" &&
    ["PENDING_DOMAIN", "PENDING_COORDINATOR", "APPROVED"].includes(req.status);
  const canReturn =
    (isBearer && hasDomainRows && req.status === "PENDING_DOMAIN") ||
    (isStaff && ["PENDING_DOMAIN", "PENDING_COORDINATOR"].includes(req.status));
  const canFacultyApprove = isStaff && req.status === "PENDING_COORDINATOR";
  const canPrint = isStaff && req.status === "APPROVED";
  const canSign = isStaff && req.status === "APPROVED" && req.signatureState === "REQUIRED";
  const canCancel =
    (isCreator || isAdmin) &&
    ["PENDING_DOMAIN", "PENDING_COORDINATOR", "RETURNED"].includes(req.status);
  const canEdit = (isCreator || isAdmin) && req.status === "RETURNED";

  const steps = buildSteps(req.status, req.signatureState);
  const okMsg = Array.isArray(sp.ok) ? sp.ok[0] : sp.ok;
  const errorMsg = Array.isArray(sp.error) ? sp.error[0] : sp.error;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <Link
          href="/portal/requests"
          className="font-mono text-[10px] uppercase tracking-[0.18em] text-smoke transition hover:text-bone"
        >
          ← All requests
        </Link>
      </div>

      <header className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div className="min-w-0">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs tracking-[0.14em] text-crimson">{req.code}</span>
            <StatusBadge status={req.status} />
            {req.status === "APPROVED" || req.signatureState !== "NOT_REQUIRED" ? (
              <SignatureBadge state={req.signatureState} />
            ) : null}
          </div>
          <h1 className="font-display text-3xl leading-tight tracking-wide text-bone md:text-4xl">
            {req.work}
          </h1>
          <p className="mt-2 text-sm text-smoke">
            Raised by {detail.creatorName} ({ROLE_LABEL[detail.creatorRole]}) on{" "}
            {formatDateTime(req.submittedAt)}
          </p>
        </div>
        {canPrint ? (
          <Link
            href={`/print/od/${req.id}`}
            target="_blank"
            rel="noreferrer"
            className={btnPrimary}
          >
            Open print sheet ↗
          </Link>
        ) : null}
      </header>

      <Flash ok={okMsg} error={errorMsg} />

      {req.status === "RETURNED" ? (
        <Alert tone="warning">
          <strong className="font-semibold">Returned for changes.</strong>{" "}
          {req.returnReason ?? "The approver asked for a correction."}
          {canEdit ? (
            <>
              {" "}
              <Link
                href={`/portal/requests/${req.id}/edit`}
                className="font-semibold underline underline-offset-4"
              >
                Edit and resubmit →
              </Link>
            </>
          ) : null}
        </Alert>
      ) : null}

      {req.status === "CANCELLED" ? (
        <Alert tone="info">This request was cancelled by the requester.</Alert>
      ) : null}

      <ol className="grid gap-2 sm:grid-cols-4">
        {steps.map((step, index) => (
          <li
            key={step.label}
            className={cn(
              "rounded-xl border px-3 py-2.5",
              step.state === "done"
                ? "border-emerald-400/25 bg-emerald-400/[0.07]"
                : step.state === "current"
                  ? "border-crimson/45 bg-crimson/[0.10]"
                  : "border-bone/10 bg-white/[0.02]",
            )}
          >
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-smoke">
              Step 0{index + 1}
              {step.state === "done" ? " · done" : step.state === "current" ? " · now" : ""}
            </p>
            <p className="mt-1 text-sm font-medium text-bone">{step.label}</p>
            <p className="text-xs leading-snug text-smoke-dim">{step.hint}</p>
          </li>
        ))}
      </ol>

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-6">
          <Card>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-2xl tracking-wide text-bone">Participants</h2>
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-smoke">
                {active.length} student{active.length === 1 ? "" : "s"} · {uniqueDates.length} day
                {uniqueDates.length === 1 ? "" : "s"}
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead>
                  <tr className="font-mono text-[10px] uppercase tracking-[0.16em] text-smoke">
                    <th className="pb-3 pr-3 font-medium">#</th>
                    <th className="pb-3 pr-3 font-medium">Roll no.</th>
                    <th className="pb-3 pr-3 font-medium">Student</th>
                    <th className="pb-3 pr-3 font-medium">Class / year</th>
                    <th className="pb-3 pr-3 font-medium">Domain</th>
                    <th className="pb-3 pr-3 font-medium">OD dates</th>
                    <th className="pb-3 pr-3 font-medium">Row status</th>
                    <th className="pb-3 font-medium">Acted by</th>
                  </tr>
                </thead>
                <tbody>
                  {active.map((p, index) => (
                    <tr key={p.id} className="border-t border-bone/10 align-top">
                      <td className="py-3 pr-3 font-mono text-xs text-smoke">{index + 1}</td>
                      <td className="whitespace-nowrap py-3 pr-3 font-mono text-xs text-bone">
                        {p.rollNo}
                      </td>
                      <td className="py-3 pr-3">
                        <p className="font-medium text-bone">{p.name}</p>
                        {p.memberId === user.id ? (
                          <span className="mt-0.5 inline-block font-mono text-[9px] uppercase tracking-[0.14em] text-crimson">
                            You
                          </span>
                        ) : null}
                      </td>
                      <td className="whitespace-nowrap py-3 pr-3 text-xs text-bone-dim">
                        {formatClassYear(p.yearOfStudy, p.classSection)}
                      </td>
                      <td className="py-3 pr-3 text-xs text-bone-dim">{p.domainName}</td>
                      <td className="min-w-[120px] py-3 pr-3 text-xs text-bone-dim">
                        {formatDateList(p.dates)}
                      </td>
                      <td className="py-3 pr-3">
                        <Badge
                          tone={
                            p.status === "APPROVED"
                              ? "green"
                              : p.status === "PENDING"
                                ? "amber"
                                : "neutral"
                          }
                        >
                          {PARTICIPANT_STATUS_LABEL[p.status] ?? p.status}
                        </Badge>
                      </td>
                      <td className="py-3 text-xs text-smoke">
                        {p.actedByName ? (
                          <>
                            <span className="block text-bone-dim">{p.actedByName}</span>
                            <span className="font-mono text-[10px]">{formatDateTime(p.actedAt)}</span>
                          </>
                        ) : (
                          "—"
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <Card>
            <h2 className="mb-4 font-display text-2xl tracking-wide text-bone">Approval trail</h2>
            <ol className="space-y-4">
              {approvals.map((entry) => (
                <li key={entry.id} className="flex gap-3">
                  <span
                    aria-hidden
                    className="mt-1.5 size-2 shrink-0 rounded-full bg-crimson shadow-[0_0_0_4px_rgba(204,52,51,0.15)]"
                  />
                  <div className="min-w-0 flex-1 border-b border-bone/10 pb-4 last:border-b-0 last:pb-0">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                      <p className="text-sm text-bone">
                        <span className="font-medium">
                          {ACTION_LABEL[entry.action] ?? entry.action}
                        </span>
                        <span className="text-smoke"> · {STAGE_LABEL[entry.stage] ?? entry.stage}</span>
                      </p>
                      <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-smoke-dim">
                        {formatDateTime(entry.createdAt)}
                      </p>
                    </div>
                    <p className="mt-0.5 text-xs text-smoke">
                      {entry.actorName} · {ROLE_LABEL[entry.actorRole]}
                    </p>
                    {entry.comment ? (
                      <p className="mt-1.5 rounded-lg bg-white/[0.03] px-3 py-2 text-sm leading-relaxed text-bone-dim">
                        {entry.comment}
                      </p>
                    ) : null}
                  </div>
                </li>
              ))}
            </ol>
          </Card>
        </div>

        <div className="space-y-5">
          {canApproveDomain ? (
            <Card className="space-y-3 border-crimson/30">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-crimson">
                  Your action
                </p>
                <h2 className="mt-1 font-display text-2xl tracking-wide text-bone">
                  Domain approval
                </h2>
              </div>
              {approvableCount === 0 ? (
                <Alert tone="warning">
                  You cannot approve your own OD row. Ask the Faculty In-charge or an admin to
                  approve it.
                </Alert>
              ) : (
                <form action={approveDomainRowsAction} className="space-y-3">
                  <input type="hidden" name="id" value={req.id} />
                  <p className="text-sm leading-relaxed text-smoke">
                    Approving <strong className="text-bone">{approvableCount} pending row(s)</strong>
                    {isBearer && user.domainName ? (
                      <>
                        {" "}
                        for <strong className="text-bone">{user.domainName}</strong>
                      </>
                    ) : (
                      " across all domains (admin override)"
                    )}
                    . When every row is approved, the request moves to the Faculty In-charge.
                  </p>
                  <label className="flex items-start gap-2.5 rounded-lg border border-bone/10 bg-white/[0.02] p-3 text-xs leading-relaxed text-smoke">
                    <input
                      type="checkbox"
                      name="flagPrincipal"
                      value="1"
                      defaultChecked={req.signatureState === "REQUIRED"}
                      className="mt-0.5 size-4 accent-[#cc3433]"
                    />
                    <span>Principal&apos;s signature will be required on the printed sheet.</span>
                  </label>
                  <SubmitButton className={`${btnPrimary} w-full`} pendingText="Approving rows…">
                    Approve domain rows ({approvableCount})
                  </SubmitButton>
                </form>
              )}
              {isBearer && myRowPending && approvableCount > 0 ? (
                <p className="text-xs leading-relaxed text-smoke-dim">
                  Your own row is excluded and stays pending for faculty or an admin to approve.
                </p>
              ) : null}
            </Card>
          ) : null}

          {canFacultyApprove ? (
            <Card className="space-y-3 border-crimson/30">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-crimson">
                  Your action
                </p>
                <h2 className="mt-1 font-display text-2xl tracking-wide text-bone">
                  Final OD approval
                </h2>
              </div>
              {pendingRows.length > 0 ? (
                <Alert tone="warning">
                  {pendingRows.length} row(s) still need domain approval before final approval.
                  {isAdmin ? " You can approve them from the domain panel." : ""}
                </Alert>
              ) : null}
              <form action={facultyApproveAction} className="space-y-3">
                <input type="hidden" name="id" value={req.id} />
                <div>
                  <label htmlFor="approval-comment" className={labelClass}>
                    Note (optional)
                  </label>
                  <textarea
                    id="approval-comment"
                    name="comment"
                    rows={2}
                    maxLength={400}
                    placeholder="Approved for media coverage…"
                    className={inputClass}
                  />
                </div>
                <label className="flex items-start gap-2.5 rounded-lg border border-bone/10 bg-white/[0.02] p-3 text-xs leading-relaxed text-smoke">
                  <input
                    type="checkbox"
                    name="flagPrincipal"
                    value="1"
                    defaultChecked={req.signatureState === "REQUIRED"}
                    className="mt-0.5 size-4 accent-[#cc3433]"
                  />
                  <span>
                    Principal&apos;s signature is required on the printed sheet (tick for essential
                    ODs).
                  </span>
                </label>
                <SubmitButton
                  className={`${btnPrimary} w-full`}
                  pendingText="Granting approval…"
                  confirm="Grant final OD approval for every participant in this request?"
                >
                  Grant final OD approval
                </SubmitButton>
              </form>
            </Card>
          ) : null}

          {canPrint ? (
            <Card className="space-y-3 border-emerald-400/30">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-emerald-300">
                  Approved
                </p>
                <h2 className="mt-1 font-display text-2xl tracking-wide text-bone">
                  Print &amp; signature
                </h2>
              </div>
              <p className="text-sm leading-relaxed text-smoke">
                Print the official sheet, collect signatures, and record the Principal&apos;s
                signature below if it is required.
              </p>
              <Link
                href={`/print/od/${req.id}`}
                target="_blank"
                rel="noreferrer"
                className={`${btnSecondary} w-full`}
              >
                Open print sheet ↗
              </Link>

              {req.signatureState === "SIGNED" ? (
                <Alert tone="success">
                  Signed by the Principal on {formatDateTime(req.signedAt)}. Recorded by{" "}
                  {detail.signedByName ?? "faculty"}.
                </Alert>
              ) : null}

              {canSign ? (
                <form action={markSignedAction} className="space-y-3">
                  <input type="hidden" name="id" value={req.id} />
                  <div>
                    <label htmlFor="sign-note" className={labelClass}>
                      Signature note (optional)
                    </label>
                    <input
                      id="sign-note"
                      name="note"
                      maxLength={400}
                      placeholder="Signed copy collected on…"
                      className={inputClass}
                    />
                  </div>
                  <SubmitButton
                    className={`${btnPrimary} w-full`}
                    pendingText="Recording signature…"
                    confirm="Confirm that the printed sheet has been physically signed by the Principal and is in the Guild's records."
                  >
                    Record Principal&apos;s signature
                  </SubmitButton>
                </form>
              ) : null}

              {req.signatureState === "NOT_REQUIRED" ? (
                <Alert tone="info">
                  {SIGNATURE_LABEL.NOT_REQUIRED}. This OD is complete once granted; the sheet is
                  ready to print for records.
                </Alert>
              ) : null}
            </Card>
          ) : null}

          <Card className="space-y-3">
            <h2 className="font-display text-2xl tracking-wide text-bone">Request details</h2>
            <dl className="space-y-2.5 text-sm">
              <DetailRow label="Reference" value={<span className="font-mono text-xs">{req.code}</span>} />
              <DetailRow label="Work engaged" value={req.work} />
              {req.venue ? <DetailRow label="Venue" value={req.venue} /> : null}
              {req.purpose ? <DetailRow label="Purpose / note" value={req.purpose} /> : null}
              <DetailRow label="OD dates" value={formatDateList(uniqueDates)} />
              <DetailRow label="Submitted" value={formatDateTime(req.submittedAt)} />
              {req.approvedAt ? (
                <DetailRow
                  label="Final approval"
                  value={`${formatDateTime(req.approvedAt)}${detail.approvedByName ? ` · ${detail.approvedByName}` : ""}`}
                />
              ) : null}
              {req.signedAt ? (
                <DetailRow label="Principal signed" value={formatDateTime(req.signedAt)} />
              ) : null}
              <DetailRow label="Raised by" value={detail.creatorName} />
              {req.signatureState === "REQUIRED" && detail.flaggedByName ? (
                <DetailRow label="Signature flagged by" value={detail.flaggedByName} />
              ) : null}
            </dl>
          </Card>

          {canFlag ? (
            <Card className="space-y-3">
              <h2 className="font-display text-2xl tracking-wide text-bone">Principal signature</h2>
              <p className="text-sm leading-relaxed text-smoke">
                {req.signatureState === "REQUIRED"
                  ? "This OD is marked essential: the printed sheet needs the Principal's signature."
                  : "Not marked essential. A domain bearer or staff can require the Principal's signature."}
              </p>
              <form action={flagPrincipalAction}>
                <input type="hidden" name="id" value={req.id} />
                <input
                  type="hidden"
                  name="required"
                  value={req.signatureState === "REQUIRED" ? "0" : "1"}
                />
                <SubmitButton className={`${btnSecondary} w-full`}>
                  {req.signatureState === "REQUIRED"
                    ? "Remove Principal signature requirement"
                    : "Mark Principal signature as required"}
                </SubmitButton>
              </form>
            </Card>
          ) : null}

          {canEdit ? (
            <Link href={`/portal/requests/${req.id}/edit`} className={`${btnPrimary} w-full`}>
              Edit and resubmit
            </Link>
          ) : null}

          {canReturn ? (
            <Card className="space-y-3">
              <h2 className="font-display text-2xl tracking-wide text-bone">Return for changes</h2>
              <form action={returnRequestAction} className="space-y-3">
                <input type="hidden" name="id" value={req.id} />
                <div>
                  <label htmlFor="return-reason" className={labelClass}>
                    Reason (sent to the requester)
                  </label>
                  <textarea
                    id="return-reason"
                    name="reason"
                    required
                    minLength={3}
                    maxLength={400}
                    rows={3}
                    placeholder="Fix the OD dates or add the missing student…"
                    className={inputClass}
                  />
                </div>
                <SubmitButton
                  className={`${btnSecondary} w-full`}
                  pendingText="Returning…"
                  confirm="Return this request to the requester? All participant rows will need fresh domain approval after resubmission."
                >
                  Return to requester
                </SubmitButton>
              </form>
            </Card>
          ) : null}

          {canCancel ? (
            <Card className="space-y-3">
              <h2 className="font-display text-2xl tracking-wide text-bone">Cancel request</h2>
              <p className="text-sm leading-relaxed text-smoke">
                Withdraw this request. It stays in the register as cancelled.
              </p>
              <form action={cancelRequestAction}>
                <input type="hidden" name="id" value={req.id} />
                <SubmitButton
                  className={`${btnDanger} w-full`}
                  pendingText="Cancelling…"
                  confirm="Cancel this OD request? This cannot be undone."
                >
                  Cancel request
                </SubmitButton>
              </form>
            </Card>
          ) : null}

          {!canApproveDomain &&
          !canFacultyApprove &&
          !canPrint &&
          !canFlag &&
          !canEdit &&
          !canReturn &&
          !canCancel ? (
            <Card>
              <h2 className="font-display text-2xl tracking-wide text-bone">No action needed</h2>
              <p className="mt-2 text-sm leading-relaxed text-smoke">
                {req.status === "APPROVED"
                  ? "This OD has been granted. You will be notified when the sheet is signed or updated."
                  : req.status === "CANCELLED"
                    ? "This request is closed."
                    : "You are viewing this request in read-only mode. The approvers will act on it shortly."}
              </p>
            </Card>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex justify-between gap-4 border-b border-bone/8 pb-2.5 last:border-b-0 last:pb-0">
      <dt className="shrink-0 text-smoke">{label}</dt>
      <dd className="text-right text-bone-dim">{value}</dd>
    </div>
  );
}

function buildSteps(
  status: string,
  signatureState: string,
): { label: string; hint: string; state: "done" | "current" | "todo" }[] {
  const domainDone = ["PENDING_COORDINATOR", "APPROVED"].includes(status);
  const facultyDone = status === "APPROVED";
  const signedDone =
    signatureState === "SIGNED" || (status === "APPROVED" && signatureState === "NOT_REQUIRED");
  return [
    { label: "Submitted", hint: "Request raised with work and dates", state: "done" },
    {
      label: "Domain approvals",
      hint: "Each student's office bearer approves",
      state: domainDone ? "done" : status === "PENDING_DOMAIN" ? "current" : "todo",
    },
    {
      label: "Faculty approval",
      hint: "Faculty In-charge grants OD",
      state: facultyDone ? "done" : status === "PENDING_COORDINATOR" ? "current" : "todo",
    },
    {
      label: "Print & sign",
      hint:
        signatureState === "REQUIRED" || signatureState === "SIGNED"
          ? "Print; Principal signs; record it"
          : "Print sheet for records",
      state: signedDone ? "done" : status === "APPROVED" ? "current" : "todo",
    },
  ];
}
