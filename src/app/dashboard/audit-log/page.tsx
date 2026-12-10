import { History } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { requireDashboardUser } from "@/lib/auth-guard";
import { prisma } from "@/lib/prisma";

export default async function AuditLogPage() {
  // Hanya Pemilik & Pengelola yang boleh mengakses Audit Log
  await requireDashboardUser(["OWNER", "MANAGER"]);

  const logs = await prisma.auditLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-semibold text-kt-text-primary">
          Audit Log
        </h1>
        <p className="mt-1 text-sm text-kt-text-secondary">
          Rekam jejak seluruh perubahan penting termasuk verifikasi pembayaran,
          kontrak, dan token akses penghuni.
        </p>
      </div>

      {logs.length === 0 ? (
        <Card className="p-10 text-center">
          <History className="mx-auto h-10 w-10 text-kt-text-secondary/50" />
          <p className="mt-3 font-heading text-base font-bold text-kt-text-primary">
            Belum ada aktivitas tercatat
          </p>
        </Card>
      ) : (
        <div className="space-y-3">
          {logs.map((log: (typeof logs)[number]) => (
            <Card key={log.id} className="space-y-2 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Badge variant="default">{log.action}</Badge>
                  <span className="text-xs font-bold text-kt-text-primary">
                    {log.entityType}
                  </span>
                  <span className="font-mono text-[11px] text-kt-text-secondary">
                    #{log.entityId.slice(-6)}
                  </span>
                </div>
                <span className="text-xs text-kt-text-secondary">
                  {log.createdAt.toLocaleString("id-ID")}
                </span>
              </div>

              <p className="text-xs text-kt-text-secondary">
                Oleh{" "}
                <strong className="font-semibold text-kt-text-primary">
                  {log.actorName}
                </strong>{" "}
                ({log.actorRole ?? "SYSTEM"})
                {log.reason ? ` — "${log.reason}"` : ""}
              </p>

              {(log.previousValue || log.newValue) && (
                <div className="grid gap-2 rounded-xl bg-background p-2.5 text-[11px] sm:grid-cols-2">
                  {log.previousValue && (
                    <div>
                      <span className="font-bold text-kt-danger">Sebelum:</span>{" "}
                      <code className="break-all">
                        {JSON.stringify(log.previousValue)}
                      </code>
                    </div>
                  )}
                  {log.newValue && (
                    <div>
                      <span className="font-bold text-kt-success">Sesudah:</span>{" "}
                      <code className="break-all">
                        {JSON.stringify(log.newValue)}
                      </code>
                    </div>
                  )}
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
