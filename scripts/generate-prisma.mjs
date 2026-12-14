import { execSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";

/**
 * Generates the Prisma Client from the schema that matches DATABASE_URL.
 *   - sqlite / file:  -> prisma/schema.sqlite.prisma (development)
 *   - mysql / mysqls: -> prisma/schema.prisma          (production)
 */

function loadEnv() {
  if (process.env.DATABASE_URL) return;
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

const url = process.env.DATABASE_URL ?? process.env.TURSO_DATABASE_URL ?? "";
const isMysql = /^mysqls?:\/\//.test(url);
const schema = isMysql ? "prisma/schema.prisma" : "prisma/schema.sqlite.prisma";

console.log(
  `\u2022 Using ${isMysql ? "MySQL" : "SQLite/libSQL"} schema: ${schema}`,
);

execSync(`prisma generate --schema ${schema}`, { stdio: "inherit" });
