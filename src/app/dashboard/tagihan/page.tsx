import {
  InvoicesManager,
  type InvoiceRowDTO,
} from "@/components/dashboard/invoices-manager";
import { isManagerOrOwner, requireDashboardUser } from "@/lib/auth-guard";
import { prisma } from "@/lib/prisma";

export default async function TagihanPage() {
  const user = await requireDashboardUser();
  const now = new Date();
  const appUrl =
    process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

  const invoices = await prisma.invoice.findMany({
    orderBy: [{ periodYear: "desc" }, { periodMonth: "desc" }, { dueDate: "asc" }],
    include: {
      payments: {
        where: { status: "PENDING" },
        orderBy: { submittedAt: "desc" },
        take: 1,
      },
      contract: {
        include: {
          room: { select: { code: true } },
          tenant: { select: { fullName: true, phone: true } },
          tokens: {
            where: { revokedAt: null, expiresAt: { gt: now } },
            orderBy: { createdAt: "desc" },
            take: 1,
            select: { token: true },
          },
        },
      },
    },
  });

  const invoiceDTOs: InvoiceRowDTO[] = invoices.map((inv) => ({
    id: inv.id,
    invoiceNumber: inv.invoiceNumber,
    periodMonth: inv.periodMonth,
    periodYear: inv.periodYear,
    dueDate: inv.dueDate.toISOString(),
    baseAmount: inv.baseAmount,
    lateFee: inv.lateFee,
    totalAmount: inv.totalAmount,
    status: inv.status,
    paidAt: inv.paidAt ? inv.paidAt.toISOString() : null,
    roomCode: inv.contract.room.code,
    tenantName: inv.contract.tenant.fullName,
    tenantPhone: inv.contract.tenant.phone,
    activeToken: inv.contract.tokens[0]?.token ?? null,
    pendingPayment: inv.payments[0]
      ? {
          id: inv.payments[0].id,
          proofUrl: inv.payments[0].proofUrl,
          transferNote: inv.payments[0].transferNote,
        }
      : null,
  }));

  return (
    <InvoicesManager
      invoices={invoiceDTOs}
      appUrl={appUrl}
      canManage={isManagerOrOwner(user.role)}
    />
  );
}
