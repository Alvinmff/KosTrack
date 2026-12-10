import { ShieldAlert } from "lucide-react";
import { TenantPortal } from "@/components/tenant/tenant-portal";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function TenantTokenPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;

  const tokenRecord =
    token.length >= 32
      ? await prisma.tenantToken.findUnique({
          where: { token },
          include: {
            contract: {
              include: {
                room: { select: { id: true, code: true } },
                tenant: { select: { fullName: true } },
                invoices: {
                  where: { status: { not: "VOID" } },
                  orderBy: [{ periodYear: "desc" }, { periodMonth: "desc" }],
                },
                tickets: {
                  orderBy: { createdAt: "desc" },
                },
                handovers: {
                  orderBy: { handoverDate: "desc" },
                },
              },
            },
          },
        })
      : null;

  const isValid =
    tokenRecord &&
    tokenRecord.revokedAt === null &&
    tokenRecord.expiresAt > new Date() &&
    tokenRecord.contract.status === "ACTIVE";

  if (!isValid || !tokenRecord) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background p-6">
        <div className="max-w-md rounded-card-lg border border-border bg-kt-surface p-8 text-center shadow-soft">
          <ShieldAlert className="mx-auto h-12 w-12 text-kt-danger" />
          <h1 className="mt-4 font-heading text-xl font-extrabold text-kt-text-primary">
            Link Akses Tidak Berlaku
          </h1>
          <p className="mt-2 text-sm text-kt-text-secondary">
            Tautan penghuni ini sudah kedaluwarsa, dicabut, atau kontrak telah
            berakhir. Silakan hubungi pemilik kos untuk mendapatkan tautan baru.
          </p>
        </div>
      </main>
    );
  }

  // Catat waktu akses terakhir
  await prisma.tenantToken.update({
    where: { id: tokenRecord.id },
    data: { lastUsedAt: new Date() },
  });

  const setting = await prisma.kosSetting.findUnique({
    where: { id: "default" },
  });

  return (
    <TenantPortal
      token={token}
      kosName={setting?.kosName ?? "KosTrack Residence"}
      bankInfo={{
        bankName: setting?.bankName ?? "BCA",
        bankAccountNumber: setting?.bankAccountNumber ?? "-",
        bankAccountHolder: setting?.bankAccountHolder ?? "Pemilik Kos",
      }}
      tenantName={tokenRecord.contract.tenant.fullName}
      roomCode={tokenRecord.contract.room.code}
      invoices={tokenRecord.contract.invoices.map((inv) => ({
        id: inv.id,
        invoiceNumber: inv.invoiceNumber,
        periodMonth: inv.periodMonth,
        periodYear: inv.periodYear,
        dueDate: inv.dueDate.toISOString(),
        totalAmount: inv.totalAmount,
        lateFee: inv.lateFee,
        status: inv.status,
      }))}
      tickets={tokenRecord.contract.tickets.map((t) => ({
        id: t.id,
        title: t.title,
        category: t.category,
        status: t.status,
        createdAt: t.createdAt.toISOString(),
        resolutionNotes: t.resolutionNotes,
      }))}
      handovers={tokenRecord.contract.handovers.map((h) => ({
        id: h.id,
        type: h.type,
        status: h.status,
        depositInitial: h.depositInitial,
        depositDeduction: h.depositDeduction,
        depositRefunded: h.depositRefunded,
        handoverDate: h.handoverDate.toISOString(),
      }))}
    />
  );
}
