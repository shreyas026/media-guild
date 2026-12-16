import type { OdStatus, SignatureState, UserRole } from "@/db/schema";

export const ROLE_LABEL: Record<UserRole, string> = {
  MEMBER: "Member",
  BEARER: "Domain Office Bearer",
  FACULTY: "Faculty In-charge",
  ADMIN: "Admin",
};

export const STATUS_LABEL: Record<OdStatus, string> = {
  PENDING_DOMAIN: "Awaiting domain approval",
  PENDING_COORDINATOR: "Awaiting faculty approval",
  APPROVED: "OD approved",
  RETURNED: "Returned for changes",
  REJECTED: "Rejected",
  CANCELLED: "Cancelled",
};

export const STATUS_SHORT: Record<OdStatus, string> = {
  PENDING_DOMAIN: "Domain review",
  PENDING_COORDINATOR: "Faculty review",
  APPROVED: "Approved",
  RETURNED: "Returned",
  REJECTED: "Rejected",
  CANCELLED: "Cancelled",
};

export const STATUS_TONE: Record<OdStatus, "amber" | "blue" | "green" | "red" | "neutral"> = {
  PENDING_DOMAIN: "amber",
  PENDING_COORDINATOR: "blue",
  APPROVED: "green",
  RETURNED: "red",
  REJECTED: "red",
  CANCELLED: "neutral",
};

export const SIGNATURE_LABEL: Record<SignatureState, string> = {
  NOT_REQUIRED: "Principal signature not required",
  REQUIRED: "Principal signature required",
  SIGNED: "Signed by Principal",
};

export const PARTICIPANT_STATUS_LABEL: Record<string, string> = {
  PENDING: "Pending",
  APPROVED: "Approved",
  REMOVED: "Removed",
};

export const STAGE_LABEL: Record<string, string> = {
  REQUEST: "Request",
  DOMAIN: "Domain office bearer",
  FACULTY: "Faculty in-charge",
  PRINCIPAL: "Principal",
  SYSTEM: "System",
};

export const ACTION_LABEL: Record<string, string> = {
  SUBMITTED: "Submitted",
  RESUBMITTED: "Resubmitted",
  APPROVED: "Approved",
  ALL_DOMAIN_APPROVED: "All domain approvals complete",
  RETURNED: "Returned for changes",
  FLAGGED: "Principal signature flag updated",
  FACULTY_APPROVED: "Final OD approval granted",
  SIGNED: "Marked as signed by Principal",
  CANCELLED: "Cancelled",
  UPDATED: "Updated",
};

export const YEAR_OPTIONS = ["I", "II", "III", "IV"] as const;

export const DEPARTMENT_SUGGESTIONS = [
  "CSE",
  "ECE",
  "EEE",
  "MECH",
  "CIVIL",
  "IT",
  "AIDS",
  "AIML",
  "CSD",
  "CYS",
  "MBA",
];

export function isStaffRole(role: UserRole): boolean {
  return role === "FACULTY" || role === "ADMIN";
}

export function isAdminRole(role: UserRole): boolean {
  return role === "ADMIN";
}

export function isBearerRole(role: UserRole): boolean {
  return role === "BEARER";
}

export function errorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  return "Something went wrong. Please try again.";
}
