import { Suspense } from "react";
import { changePasswordAction } from "@/actions/profile";
import { PortalLoading } from "@/components/portal/chrome";
import { SubmitButton } from "@/components/portal/submit-button";
import {
  btnPrimary,
  Card,
  Field,
  Flash,
  inputClass,
  PageHeading,
} from "@/components/portal/ui";
import { requireUser } from "@/lib/auth";
import { formatClassYear } from "@/lib/dates";
import { ROLE_LABEL } from "@/lib/od";

type Search = Promise<{ ok?: string | string[]; error?: string | string[] }>;

export default function ProfilePage({ searchParams }: { searchParams: Search }) {
  return (
    <Suspense fallback={<PortalLoading />}>
      <ProfileInner searchParams={searchParams} />
    </Suspense>
  );
}

async function ProfileInner({ searchParams }: { searchParams: Search }) {
  const sp = await searchParams;
  const user = await requireUser();

  return (
    <div className="space-y-6">
      <PageHeading
        eyebrow="Portal"
        title="Profile"
        description="Your account details and password. Contact the Guild admin if your roll number, class or domain needs correcting."
      />

      <Flash ok={sp.ok} error={sp.error} />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="font-display text-2xl tracking-wide text-bone">Your account</h2>
          <dl className="mt-4 space-y-2.5 text-sm">
            <Row label="Name" value={user.name} />
            <Row label="Email" value={user.email} />
            <Row label="Role" value={ROLE_LABEL[user.role]} />
            {user.rollNo ? <Row label="Roll no." value={<span className="font-mono text-xs">{user.rollNo}</span>} /> : null}
            {user.department ? <Row label="Department" value={user.department} /> : null}
            {user.classSection ? (
              <Row label="Class / year" value={formatClassYear(user.yearOfStudy, user.classSection)} />
            ) : null}
            {user.domainName ? <Row label="Domain" value={user.domainName} /> : null}
          </dl>
        </Card>

        <Card>
          <h2 className="font-display text-2xl tracking-wide text-bone">Change password</h2>
          <p className="mt-1 text-sm leading-relaxed text-smoke">
            Use at least 5 characters. Changing your password signs out every other session.
          </p>
          <form action={changePasswordAction} className="mt-4 space-y-4">
            <Field label="Current password" htmlFor="currentPassword">
              <input
                id="currentPassword"
                name="currentPassword"
                type="password"
                autoComplete="current-password"
                required
                className={inputClass}
              />
            </Field>
            <Field label="New password" htmlFor="newPassword" hint="Minimum 5 characters.">
              <input
                id="newPassword"
                name="newPassword"
                type="password"
                autoComplete="new-password"
                minLength={5}
                required
                className={inputClass}
              />
            </Field>
            <Field label="Confirm new password" htmlFor="confirmPassword">
              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                autoComplete="new-password"
                minLength={5}
                required
                className={inputClass}
              />
            </Field>
            <SubmitButton className={`${btnPrimary} w-full`} pendingText="Updating password…">
              Update password
            </SubmitButton>
          </form>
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
