import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/admin/ui";
import { listAuditLogs } from "@/lib/audit";

export const dynamic = "force-dynamic";

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeStyle: "short",
});

export const metadata: Metadata = { title: "Audit log | LEVELING MEDIA CMS" };

export default async function AuditPage() {
  const logs = await listAuditLogs(prisma as any, 200);

  return (
    <>
      <PageHeader
        title="Audit log"
        description="Recent CMS activity. Shows who changed what and when."
      />
      {logs.length === 0 ? (
        <div className="cms-card"><p className="cms-empty">No activity recorded yet.</p></div>
      ) : (
        <div className="cms-card">
          <div className="cms-audit-list">
            {logs.map((log: any) => (
              <div className="cms-audit-row" key={log.id}>
                <div className="cms-audit-main">
                  <strong>{log.summary}</strong>
                  <span className="cms-audit-meta">
                    {log.actorName || "System"}{log.actorEmail ? ` · ${log.actorEmail}` : ""} · {log.action} · {log.entity}{log.entityId ? ` (${String(log.entityId).slice(0, 8)})` : ""}
                  </span>
                </div>
                <span className="cms-audit-time">{log.createdAt ? dateFormat.format(new Date(log.createdAt)) : ""}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
