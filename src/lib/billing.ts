import { prisma } from "@/lib/prisma";

/**
 * Menghitung tanggal jatuh tempo aman untuk bulan/tahun tertentu (menghindari overflow tgl 29-31).
 */
export function computeDueDate(
  year: number,
  month: number, // 1-12
  billingDay: number
): Date {
  const lastDayOfMonth = new Date(year, month, 0).getDate();
  const safeDay = Math.min(Math.max(1, billingDay), lastDayOfMonth);
  return new Date(year, month - 1, safeDay, 23, 59, 59, 0);
}

/**
 * Membuat tagihan bulanan otomatis untuk seluruh kontrak aktif pada periode tertentu (idempoten).
 */
export async function generateMonthlyInvoices(
  periodMonth: number,
  periodYear: number,
  actor?: { id: string; name: string; role: string }
): Promise<{ createdCount: number; skippedCount: number }> {
  const endOfTargetMonth = new Date(periodYear, periodMonth, 0, 23, 59, 59, 999);

  const activeContracts = await prisma.contract.findMany({
    where: {
      status: "ACTIVE",
      startDate: { lte: endOfTargetMonth },
    },
    include: {
      room: { select: { code: true } },
    },
  });

  let createdCount = 0;
  let skippedCount = 0;

  for (const contract of activeContracts) {
    const existing = await prisma.invoice.findUnique({
      where: {
        contractId_periodYear_periodMonth: {
          contractId: contract.id,
          periodYear,
          periodMonth,
        },
      },
      select: { id: true },
    });

    if (existing) {
      skippedCount += 1;
      continue;
    }

    const dueDate = computeDueDate(
      periodYear,
      periodMonth,
      contract.billingDay
    );
    const cleanRoomCode = contract.room.code.replace(/[^A-Za-z0-9]/g, "");
    const invoiceNumber = `INV-${periodYear}${String(periodMonth).padStart(
      2,
      "0"
    )}-${cleanRoomCode}-${contract.id.slice(-4).toUpperCase()}`;

    const invoice = await prisma.invoice.create({
      data: {
        invoiceNumber,
        contractId: contract.id,
        periodMonth,
        periodYear,
        dueDate,
        baseAmount: contract.monthlyRent,
        lateFee: 0,
        totalAmount: contract.monthlyRent,
        status: "UNPAID",
      },
    });

    if (actor) {
      await prisma.auditLog.create({
        data: {
          actorId: actor.id,
          actorName: actor.name,
          actorRole: actor.role,
          entityType: "Invoice",
          entityId: invoice.id,
          action: "GENERATE_INVOICE",
          newValue: {
            invoiceNumber: invoice.invoiceNumber,
            totalAmount: invoice.totalAmount,
          },
        },
      });
    }

    createdCount += 1;
  }

  return { createdCount, skippedCount };
}

/**
 * Menghitung ulang denda keterlambatan untuk tagihan UNPAID yang melewati masa tenggang.
 */
export async function recalculateLateFees(): Promise<{ updatedCount: number }> {
  const setting = await prisma.kosSetting.findUnique({
    where: { id: "default" },
    select: { lateFeePerDay: true, gracePeriodDays: true },
  });

  const lateFeePerDay = setting?.lateFeePerDay ?? 10000;
  const gracePeriodDays = setting?.gracePeriodDays ?? 3;

  const unpaidInvoices = await prisma.invoice.findMany({
    where: { status: "UNPAID" },
  });

  const now = new Date();
  let updatedCount = 0;

  for (const inv of unpaidInvoices) {
    const graceDeadline = new Date(inv.dueDate);
    graceDeadline.setDate(graceDeadline.getDate() + gracePeriodDays);

    if (now <= graceDeadline) {
      if (inv.lateFee !== 0) {
        await prisma.invoice.update({
          where: { id: inv.id },
          data: { lateFee: 0, totalAmount: inv.baseAmount },
        });
        updatedCount += 1;
      }
      continue;
    }

    const diffMs = now.getTime() - graceDeadline.getTime();
    const daysLate = Math.max(1, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
    const newLateFee = daysLate * lateFeePerDay;
    const newTotal = inv.baseAmount + newLateFee;

    if (inv.lateFee !== newLateFee || inv.totalAmount !== newTotal) {
      await prisma.invoice.update({
        where: { id: inv.id },
        data: {
          lateFee: newLateFee,
          totalAmount: newTotal,
        },
      });
      updatedCount += 1;
    }
  }

  return { updatedCount };
}

/**
 * Membangun tautan wa.me dengan pesan tagihan terisi otomatis.
 */
export function buildWhatsAppBillingUrl(params: {
  phone: string;
  tenantName: string;
  roomCode: string;
  periodLabel: string;
  totalAmountFormatted: string;
  dueDateFormatted: string;
  tenantPortalUrl: string;
}): string {
  const message =
    `Halo ${params.tenantName}, ini pengingat tagihan sewa kamar ${params.roomCode} ` +
    `periode ${params.periodLabel} sebesar ${params.totalAmountFormatted} ` +
    `(jatuh tempo ${params.dueDateFormatted}).\n\n` +
    `Silakan cek rincian transfer dan unggah bukti bayar melalui tautan ini:\n${params.tenantPortalUrl}`;

  const cleanPhone = params.phone.replace(/\D/g, "");
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}
