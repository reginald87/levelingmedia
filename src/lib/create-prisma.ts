import { PrismaClient } from "@prisma/client";
import { PrismaLibSQL } from "@prisma/adapter-libsql";

/**
 * Creates a Prisma client.
 *
 * When the configured URL points at a libSQL/Turso database (libsql:// or
 * https://), the libSQL driver adapter is used. Otherwise a regular client is
 * created against the datasource URL (e.g. a local SQLite file in development).
 */
export function createPrismaClient(): PrismaClient {
  const url = process.env.TURSO_DATABASE_URL ?? process.env.DATABASE_URL ?? "";
  const log: ("warn" | "error")[] =
    process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"];

  if (/^(libsql|https?):\/\//.test(url)) {
    const adapter = new PrismaLibSQL({
      url,
      authToken: process.env.TURSO_AUTH_TOKEN,
    });
    return new PrismaClient({ adapter, log });
  }

  return new PrismaClient({ log });
}
