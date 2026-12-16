import { sql } from "drizzle-orm";
import { counters } from "./schema";
import { todayIST } from "@/lib/dates";

type Tx = {
  insert: typeof import("./index").db.insert;
};

type DbLike = Pick<typeof import("./index").db, "insert">;

/** Atomically allocate the next OD reference for the current year. */
export async function nextRequestCode(tx: DbLike, year = todayIST().slice(0, 4)): Promise<string> {
  const key = `od-${year}`;
  const [row] = await tx
    .insert(counters)
    .values({ key, value: 1 })
    .onConflictDoUpdate({
      target: counters.key,
      set: { value: sql`${counters.value} + 1` },
    })
    .returning({ value: counters.value });
  return `MG-OD-${year}-${String(row.value).padStart(4, "0")}`;
}

export type { Tx };
