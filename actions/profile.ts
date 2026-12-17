"use server";

import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { auditLogs, sessions, users } from "@/db/schema";
import { createSession, requireUser } from "@/lib/auth";
import { hashPassword, verifyPassword } from "@/lib/password";

export async function changePasswordAction(formData: FormData) {
  const user = await requireUser();
  const back = "/portal/profile";
  const current = String(formData.get("currentPassword") ?? "");
  const next = String(formData.get("newPassword") ?? "");
  const confirm = String(formData.get("confirmPassword") ?? "");

  const fail = (message: string): never =>
    redirect(`${back}?error=${encodeURIComponent(message)}`);

  if (!current || !next || !confirm) fail("Fill in all three password fields.");
  if (next.length < 5) fail("New password must be at least 5 characters.");
  if (next !== confirm) fail("New password and confirmation do not match.");

  const [row] = await db
    .select({ passwordHash: users.passwordHash })
    .from(users)
    .where(eq(users.id, user.id))
    .limit(1);
  if (!row || !verifyPassword(current, row.passwordHash)) {
    fail("Current password is incorrect.");
  }

  await db
    .update(users)
    .set({ passwordHash: hashPassword(next), updatedAt: new Date() })
    .where(eq(users.id, user.id));
  await db.delete(sessions).where(eq(sessions.userId, user.id));
  await db.insert(auditLogs).values({
    actorId: user.id,
    action: "PASSWORD_CHANGED",
    entity: "user",
    entityId: user.id,
  });
  await createSession(user.id);
  redirect(`${back}?ok=${encodeURIComponent("Password updated. Other sessions have been signed out.")}`);
}
