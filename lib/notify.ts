import { and, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { notifications, users, type UserRole } from "@/db/schema";

export type NotifyPayload = {
  type?: string;
  title: string;
  body?: string;
  link?: string;
};

export async function notifyUsers(userIds: string[], payload: NotifyPayload): Promise<void> {
  const unique = [...new Set(userIds.filter(Boolean))];
  if (unique.length === 0) return;
  await db.insert(notifications).values(
    unique.map((userId) => ({
      userId,
      type: payload.type ?? "info",
      title: payload.title,
      body: payload.body ?? "",
      link: payload.link ?? "/portal",
    })),
  );
}

export async function userIdsByRole(
  role: UserRole,
  opts: { domainId?: string } = {},
): Promise<string[]> {
  const conditions = [eq(users.role, role), eq(users.isActive, true)];
  if (opts.domainId) conditions.push(eq(users.domainId, opts.domainId));
  const rows = await db
    .select({ id: users.id })
    .from(users)
    .where(and(...conditions));
  return rows.map((r) => r.id);
}

export async function userIdsByRoles(roles: UserRole[]): Promise<string[]> {
  const rows = await db
    .select({ id: users.id })
    .from(users)
    .where(and(inArray(users.role, roles), eq(users.isActive, true)));
  return rows.map((r) => r.id);
}
