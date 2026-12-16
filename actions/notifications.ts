"use server";

import { redirect } from "next/navigation";
import { and, eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import { notifications } from "@/db/schema";
import { requireUser } from "@/lib/auth";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function openNotificationAction(formData: FormData) {
  const user = await requireUser();
  const id = String(formData.get("id") ?? "");
  if (!UUID_RE.test(id)) redirect("/portal/notifications");

  const [row] = await db
    .select()
    .from(notifications)
    .where(and(eq(notifications.id, id), eq(notifications.userId, user.id)))
    .limit(1);
  if (!row) redirect("/portal/notifications");

  if (!row.readAt) {
    await db.update(notifications).set({ readAt: new Date() }).where(eq(notifications.id, id));
  }
  const link = row.link.startsWith("/portal") ? row.link : "/portal/notifications";
  redirect(link);
}

export async function markAllReadAction() {
  const user = await requireUser();
  await db
    .update(notifications)
    .set({ readAt: new Date() })
    .where(and(eq(notifications.userId, user.id), isNull(notifications.readAt)));
  redirect("/portal/notifications");
}
