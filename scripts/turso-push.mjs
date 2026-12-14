import { execSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { createClient } from "@libsql/client";

/**
 * Applies prisma/schema.sqlite.prisma to a Turso / libSQL database.
 *
 *   npm run db:push:turso
 *
 * Requires TURSO_DATABASE_URL (libsql://... or https://...) and TURSO_AUTH_TOKEN.
 */

function loadEnv() {
  for (const file of [".env.local", ".env"]) {
    if (!existsSync(file)) continue;
    const lines = readFileSync(file, "utf8").split(/\r?\n/);
    for (const line of lines) {
      const match = line.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*)\s*$/);
      if (!match) continue;
      let value = match[2].trim();
      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1);
      }
      if (!(match[1] in process.env)) process.env[match[1]] = value;
    }
  }
}

loadEnv();

const url = process.env.TURSO_DATABASE_URL ?? process.env.DATABASE_URL ?? "";
if (!/^(libsql|https?):\/\//.test(url)) {
  console.error(
    "Set TURSO_DATABASE_URL (or DATABASE_URL) to your Turso libsql:// URL.",
  );
  process.exit(1);
}

const authToken = process.env.TURSO_AUTH_TOKEN;
if (!authToken) {
  console.error("Set TURSO_AUTH_TOKEN to a token for this Turso database.");
  process.exit(1);
}

console.log("• Generating schema SQL from prisma/schema.sqlite.prisma ...");
const sql = execSync(
  "npx prisma migrate diff --from-empty --to-schema-datamodel prisma/schema.sqlite.prisma --script",
  { encoding: "utf8" },
);

const client = createClient({ url, authToken });
try {
  await client.executeMultiple(sql);
  console.log("\u2713 Schema applied to Turso.");
} catch (error) {
  console.error("\u2717 Failed to apply schema:", error);
  process.exitCode = 1;
} finally {
  client.close();
}
