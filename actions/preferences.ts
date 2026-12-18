"use server";

import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { normalizeDashboardOrder } from "@/lib/dashboard-widgets";

export type SaveLayoutResult = { ok: boolean; error?: string };

export async function saveDashboardLayoutAction(order: string[]): Promise<SaveLayoutResult> {
  const user = await requireUser();
  try {
    const next = normalizeDashboardOrder(order);
    await db
      .update(users)
      .set({ dashboardLayout: next, updatedAt: new Date() })
      .where(eq(users.id, user.id));
    return { ok: true };
  } catch {
    return { ok: false, error: "Could not save your layout. Try again." };
  }
}
