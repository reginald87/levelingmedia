import type { PrismaClient } from "@prisma/client";
import { randomUUID } from "crypto";

export type AuditInput = {
  actorId?: string | null;
  actorName?: string | null;
  actorEmail?: string | null;
  action: string;
  entity: string;
  entityId?: string | null;
  summary: string;
  meta?: unknown;
};

function metaString(meta: unknown) {
  if (meta === undefined || meta === null) return null;
  try { return JSON.stringify(meta).slice(0, 8000); } catch { return null; }
}

export async function logAudit(prisma: PrismaClient, input: AuditInput) {
  try {
    const p: any = prisma as any;
    const data = {
      actorId: input.actorId || null,
      actorName: input.actorName || null,
      actorEmail: input.actorEmail || null,
      action: input.action,
      entity: input.entity,
      entityId: input.entityId || null,
      summary: input.summary,
      meta: metaString(input.meta),
    };
    if (p.auditLog?.create) {
      await p.auditLog.create({ data });
      return;
    }
    const id = randomUUID();
    const now = new Date().toISOString();
    await p.$executeRawUnsafe(
      `INSERT INTO "AuditLog" ("id","actorId","actorName","actorEmail","action","entity","entityId","summary","meta","createdAt") VALUES (?,?,?,?,?,?,?,?,?,?)`,
      id, data.actorId, data.actorName, data.actorEmail, data.action, data.entity, data.entityId, data.summary, data.meta, now
    );
  } catch (e) {
    console.error("Audit log failed", e);
  }
}

export async function listAuditLogs(prisma: PrismaClient, limit = 200) {
  try {
    const p: any = prisma as any;
    if (p.auditLog?.findMany) {
      return await p.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: limit });
    }
    const rows = await p.$queryRawUnsafe(
      `SELECT "id","actorId","actorName","actorEmail","action","entity","entityId","summary","meta","createdAt" FROM "AuditLog" ORDER BY "createdAt" DESC LIMIT ?`,
      limit
    );
    return Array.isArray(rows) ? rows : [];
  } catch (e) {
    console.error("Audit log read failed", e);
    return [];
  }
}
