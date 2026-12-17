"use server";

import { redirect } from "next/navigation";
import { and, eq, ne, sql } from "drizzle-orm";
import { db } from "@/db";
import { auditLogs, domains, users, type UserRole } from "@/db/schema";
import { requireRole } from "@/lib/auth";
import { hashPassword } from "@/lib/password";
import { errorMessage } from "@/lib/od";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ROLES: UserRole[] = ["MEMBER", "BEARER", "FACULTY", "ADMIN"];

function fail(path: string, message: string): never {
  const sep = path.includes("?") ? "&" : "?";
  redirect(`${path}${sep}error=${encodeURIComponent(message)}`);
}
function ok(path: string, message: string): never {
  const sep = path.includes("?") ? "&" : "?";
  redirect(`${path}${sep}ok=${encodeURIComponent(message)}`);
}

type MemberInput = {
  email: string;
  name: string;
  role: UserRole;
  rollNo: string | null;
  department: string;
  classSection: string;
  yearOfStudy: string;
  domainId: string | null;
  password: string;
  isActive: boolean;
};

function parseMember(formData: FormData, back: string, requirePassword: boolean): MemberInput {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const name = String(formData.get("name") ?? "").trim();
  const roleRaw = String(formData.get("role") ?? "MEMBER");
  const rollNoRaw = String(formData.get("rollNo") ?? "").trim().toUpperCase();
  const department = String(formData.get("department") ?? "").trim().toUpperCase();
  const classSection = String(formData.get("classSection") ?? "").trim().toUpperCase();
  const yearOfStudy = String(formData.get("yearOfStudy") ?? "").trim();
  const domainRaw = String(formData.get("domainId") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const isActive = formData.get("isActive") !== "0";

  if (!EMAIL_RE.test(email) || email.length > 160) fail(back, "Enter a valid email address.");
  if (name.length < 2 || name.length > 100) fail(back, "Name must be between 2 and 100 characters.");
  if (!ROLES.includes(roleRaw as UserRole)) fail(back, "Choose a valid role.");
  const role = roleRaw as UserRole;

  let domainId: string | null = UUID_RE.test(domainRaw) ? domainRaw : null;
  if ((role === "MEMBER" || role === "BEARER") && !domainId) {
    fail(back, "Choose a domain for this member.");
  }
  if (role === "FACULTY" || role === "ADMIN") domainId = null;

  if (role === "MEMBER") {
    if (!rollNoRaw) fail(back, "Roll number is required for a student member.");
    if (!department) fail(back, "Department is required for a student member.");
    if (!classSection) fail(back, "Class / section is required for a student member.");
    if (!["I", "II", "III", "IV"].includes(yearOfStudy)) {
      fail(back, "Choose the year of study (I–IV) for a student member.");
    }
  }

  if (requirePassword || password) {
    if (password.length < 5) fail(back, "Password must be at least 5 characters.");
  }

  return {
    email,
    name,
    role,
    rollNo: rollNoRaw || null,
    department: role === "MEMBER" ? department : "",
    classSection: role === "MEMBER" ? classSection : "",
    yearOfStudy: role === "MEMBER" ? yearOfStudy : "",
    domainId,
    password,
    isActive,
  };
}

export async function createMemberAction(formData: FormData) {
  const admin = await requireRole("ADMIN");
  const back = "/portal/admin/members";
  const input = parseMember(formData, back, true);

  if (input.domainId) {
    const [domain] = await db.select({ id: domains.id }).from(domains).where(eq(domains.id, input.domainId)).limit(1);
    if (!domain) fail(back, "Selected domain was not found.");
  }
  const [existingEmail] = await db.select({ id: users.id }).from(users).where(eq(users.email, input.email)).limit(1);
  if (existingEmail) fail(back, "A user with that email already exists.");
  if (input.rollNo) {
    const [existingRoll] = await db.select({ id: users.id }).from(users).where(eq(users.rollNo, input.rollNo)).limit(1);
    if (existingRoll) fail(back, "A user with that roll number already exists.");
  }

  try {
    const [created] = await db
      .insert(users)
      .values({
        email: input.email,
        name: input.name,
        role: input.role,
        rollNo: input.rollNo,
        department: input.department,
        classSection: input.classSection,
        yearOfStudy: input.yearOfStudy,
        domainId: input.domainId,
        isActive: input.isActive,
        passwordHash: hashPassword(input.password),
      })
      .returning({ id: users.id });
    await db.insert(auditLogs).values({
      actorId: admin.id,
      action: "USER_CREATED",
      entity: "user",
      entityId: created.id,
      meta: { email: input.email, role: input.role },
    });
  } catch (error) {
    fail(back, errorMessage(error));
  }
  ok(back, `Member ${input.name} created.`);
}

export async function updateMemberAction(formData: FormData) {
  const admin = await requireRole("ADMIN");
  const id = String(formData.get("id") ?? "");
  const back = `/portal/admin/members/${id}`;
  if (!UUID_RE.test(id)) fail("/portal/admin/members", "Invalid member.");

  const [target] = await db.select().from(users).where(eq(users.id, id)).limit(1);
  if (!target) fail("/portal/admin/members", "Member not found.");

  const input = parseMember(formData, back, false);

  const losesAdmin =
    target.role === "ADMIN" && (input.role !== "ADMIN" || !input.isActive);
  if (losesAdmin) {
    if (target.id === admin.id) {
      fail(back, "You cannot remove your own admin access or deactivate yourself.");
    }
    const [row] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(users)
      .where(and(eq(users.role, "ADMIN"), eq(users.isActive, true), ne(users.id, target.id)));
    if ((row?.count ?? 0) === 0) fail(back, "At least one active admin must remain.");
  }

  if (input.email !== target.email) {
    const [existingEmail] = await db
      .select({ id: users.id })
      .from(users)
      .where(and(eq(users.email, input.email), ne(users.id, id)))
      .limit(1);
    if (existingEmail) fail(back, "Another user already has that email.");
  }
  if (input.rollNo && input.rollNo !== target.rollNo) {
    const [existingRoll] = await db
      .select({ id: users.id })
      .from(users)
      .where(and(eq(users.rollNo, input.rollNo), ne(users.id, id)))
      .limit(1);
    if (existingRoll) fail(back, "Another user already has that roll number.");
  }
  if (input.domainId) {
    const [domain] = await db.select({ id: domains.id }).from(domains).where(eq(domains.id, input.domainId)).limit(1);
    if (!domain) fail(back, "Selected domain was not found.");
  }

  try {
    await db
      .update(users)
      .set({
        email: input.email,
        name: input.name,
        role: input.role,
        rollNo: input.rollNo,
        department: input.department,
        classSection: input.classSection,
        yearOfStudy: input.yearOfStudy,
        domainId: input.domainId,
        isActive: input.isActive,
        updatedAt: new Date(),
        ...(input.password ? { passwordHash: hashPassword(input.password) } : {}),
      })
      .where(eq(users.id, id));
    await db.insert(auditLogs).values({
      actorId: admin.id,
      action: "USER_UPDATED",
      entity: "user",
      entityId: id,
      meta: {
        email: input.email,
        role: input.role,
        isActive: input.isActive,
        passwordReset: Boolean(input.password),
      },
    });
  } catch (error) {
    fail(back, errorMessage(error));
  }
  ok(back, "Member updated.");
}

export async function createDomainAction(formData: FormData) {
  const admin = await requireRole("ADMIN");
  const back = "/portal/admin/domains";
  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  if (name.length < 2 || name.length > 80) fail(back, "Domain name must be between 2 and 80 characters.");
  if (description.length > 300) fail(back, "Description must be 300 characters or fewer.");
  const slug =
    String(formData.get("slug") ?? "").trim().toLowerCase() ||
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  if (!/^[a-z0-9-]{2,60}$/.test(slug)) fail(back, "Slug must use lowercase letters, numbers and hyphens.");

  const [existing] = await db.select({ id: domains.id }).from(domains).where(eq(domains.slug, slug)).limit(1);
  if (existing) fail(back, "A domain with that slug already exists.");

  const [created] = await db.insert(domains).values({ name, slug, description }).returning({ id: domains.id });
  await db.insert(auditLogs).values({
    actorId: admin.id,
    action: "DOMAIN_CREATED",
    entity: "domain",
    entityId: created.id,
    meta: { name, slug },
  });
  ok(back, `Domain "${name}" added.`);
}
