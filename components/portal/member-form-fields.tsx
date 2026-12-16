import type { UserRole } from "@/db/schema";
import { YEAR_OPTIONS } from "@/lib/od";
import { Field, inputClass } from "./ui";

export type MemberDefaults = {
  email?: string;
  name?: string;
  role?: UserRole;
  rollNo?: string | null;
  department?: string;
  classSection?: string;
  yearOfStudy?: string;
  domainId?: string | null;
  isActive?: boolean;
};

export function MemberFormFields({
  domains,
  defaults = {},
  requirePassword,
}: {
  domains: { id: string; name: string }[];
  defaults?: MemberDefaults;
  requirePassword: boolean;
}) {
  const role = defaults.role ?? "MEMBER";
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label="Full name" htmlFor="name">
        <input
          id="name"
          name="name"
          required
          minLength={2}
          maxLength={100}
          defaultValue={defaults.name ?? ""}
          className={inputClass}
        />
      </Field>
      <Field label="Email" htmlFor="email" hint="Students: name@srishakthi.ac.in · Staff: name@siet.ac.in">
        <input
          id="email"
          name="email"
          type="email"
          required
          maxLength={160}
          defaultValue={defaults.email ?? ""}
          className={inputClass}
        />
      </Field>
      <Field label="Role" htmlFor="role">
        <select
          id="role"
          name="role"
          defaultValue={role}
          className={`${inputClass} [&>option]:bg-[#0d1220]`}
        >
          <option value="MEMBER">Member (student)</option>
          <option value="BEARER">Domain Office Bearer</option>
          <option value="FACULTY">Faculty In-charge</option>
          <option value="ADMIN">Admin</option>
        </select>
      </Field>
      <Field label="Domain" htmlFor="domainId" hint="Required for members and office bearers. Ignored for staff roles.">
        <select
          id="domainId"
          name="domainId"
          defaultValue={defaults.domainId ?? ""}
          className={`${inputClass} [&>option]:bg-[#0d1220]`}
        >
          <option value="">— None —</option>
          {domains.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Roll number" htmlFor="rollNo" hint="Required for student members. Must be unique.">
        <input
          id="rollNo"
          name="rollNo"
          maxLength={40}
          defaultValue={defaults.rollNo ?? ""}
          placeholder="e.g. 24CS001"
          className={`${inputClass} font-mono uppercase`}
        />
      </Field>
      <Field label="Department" htmlFor="department" hint="Required for student members.">
        <input
          id="department"
          name="department"
          maxLength={40}
          defaultValue={defaults.department ?? ""}
          placeholder="CSE"
          className={`${inputClass} uppercase`}
        />
      </Field>
      <Field label="Class / section" htmlFor="classSection" hint="Required for student members.">
        <input
          id="classSection"
          name="classSection"
          maxLength={40}
          defaultValue={defaults.classSection ?? ""}
          placeholder="CSE-A"
          className={`${inputClass} uppercase`}
        />
      </Field>
      <Field label="Year of study" htmlFor="yearOfStudy" hint="Required for student members.">
        <select
          id="yearOfStudy"
          name="yearOfStudy"
          defaultValue={defaults.yearOfStudy ?? ""}
          className={`${inputClass} [&>option]:bg-[#0d1220]`}
        >
          <option value="">— Select —</option>
          {YEAR_OPTIONS.map((y) => (
            <option key={y} value={y}>
              Year {y}
            </option>
          ))}
        </select>
      </Field>
      <Field
        label={requirePassword ? "Password" : "Reset password (optional)"}
        htmlFor="password"
        hint={
          requirePassword
            ? "Minimum 8 characters. Share it with the member securely."
            : "Leave blank to keep the current password. Minimum 8 characters if set."
        }
      >
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          minLength={requirePassword ? 8 : undefined}
          required={requirePassword}
          className={inputClass}
        />
      </Field>
      <Field label="Account status" htmlFor="isActive">
        <select
          id="isActive"
          name="isActive"
          defaultValue={defaults.isActive === false ? "0" : "1"}
          className={`${inputClass} [&>option]:bg-[#0d1220]`}
        >
          <option value="1">Active — can sign in</option>
          <option value="0">Deactivated — blocked from signing in</option>
        </select>
      </Field>
    </div>
  );
}
