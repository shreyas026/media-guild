import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL is not set");
}

type PgClient = ReturnType<typeof postgres>;
const globalForDb = globalThis as unknown as { __mgPg?: PgClient };

const client =
  globalForDb.__mgPg ??
  postgres(connectionString, {
    prepare: false,
    max: 3,
    idle_timeout: 20,
    connect_timeout: 15,
  });

if (process.env.NODE_ENV !== "production") {
  globalForDb.__mgPg = client;
}

export const db = drizzle(client, { schema });
export { client as sqlClient };
