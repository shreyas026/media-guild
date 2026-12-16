"use server";

import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { auditLogs, users } from "@/db/schema";
import { createSession, destroySession } from "@/lib/auth";
import { verifyPassword } from "@/lib/password";

export async function loginAction(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    redirect("/login?error=" + encodeURIComponent("Enter your email and password."));
  }

  const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);

  if (!user || !verifyPassword(password, user.passwordHash)) {
    redirect("/login?error=" + encodeURIComponent("Invalid email or password."));
  }
  if (!user.isActive) {
    redirect("/login?error=" + encodeURIComponent("This account has been deactivated. Contact an admin."));
  }

  await db.update(users).set({ lastLoginAt: new Date() }).where(eq(users.id, user.id));
  await db.insert(auditLogs).values({
    actorId: user.id,
    action: "LOGIN",
    entity: "user",
    entityId: user.id,
  });
  await createSession(user.id);
  redirect("/portal");
}

export async function logoutAction() {
  await destroySession();
  redirect("/login");
}
