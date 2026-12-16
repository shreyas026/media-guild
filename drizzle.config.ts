import fs from "node:fs";
import path from "node:path";
import { defineConfig } from "drizzle-kit";

function loadEnvLocal() {
  try {
    const file = path.join(process.cwd(), ".env.local");
    for (const line of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
      const match = line.match(/^([A-Z0-9_]+)=(.*)$/);
      if (!match) continue;
      if (process.env[match[1]] === undefined) {
        process.env[match[1]] = match[2].replace(/^"|"$/g, "");
      }
    }
  } catch {
    // .env.local is optional when variables come from the shell.
  }
}

loadEnvLocal();

export default defineConfig({
  schema: "./db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL ?? "",
  },
  strict: true,
  verbose: true,
});
