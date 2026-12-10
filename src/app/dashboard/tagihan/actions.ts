"use server";

import { revalidatePath } from "next/cache";
import { requireActionActor } from "@/lib/auth-guard";
import { generateMonthlyInvoices, recalculateLateFees } from "@/lib/billing";
import { prisma } from "@/lib/prisma";
import {
  generateInvoicesSchema,
  manualPaySchema,
} from "@/lib/validations/invoice";

export interface InvoiceActionResult {
  ok: boolean;
  message: string;
}

export async function generateInvoicesAction(
  rawInput: unknown
): Promise<InvoiceActionResult> {
  try {
    const actor = await requireActionActor(["OWNER", "MANAGER"]);
    const parsed = generateInvoicesSchema.safeParse(rawInput);
    if (!parsed.success) {
      return {
        ok: false,
        message: parsed.error.issues[0]?.message ?? "Periode tagihan tidak valid.",
      };
    }

    const { createdCount, skippedCount } = await generateMonthlyInvoices(
      parsed.data.periodMonth,
      parsed.data.periodYear,
      actor
    );
    await recalculateLateFees();

    revalidatePath("/dashboard/tagihan");
    revalidatePath("/dashboard");

    return {
      ok: true,
      message: `${createdCount} tagihan baru dibuat (${skippedCount} kontrak sudah memiliki tagihan pada periode ini).`,
    };
  } catch (err) {
    return {
      ok: false,
      message:
        err instanceof Error ? err.message : "Gagal membuat tagihan bulanan.",
    };
  }
}

export async function recalculateLateFeesAction(): Promise<InvoiceActionResult> {
  try {
    await requireActionActor(["OWNER", "MANAGER", "STAFF"]);
    const { updatedCount } = await recalculateLateFees();
    revalidatePath("/dashboard/tagihan");
    revalidatePath("/dashboard");
    return {
      ok: true,
      message: `Perhitungan denda selesai (${updatedCount} tagihan diperbarui).`,
    };
  } catch (err) {
    return {
      ok: false,
      message:
        err instanceof Error ? err.message : "Gagal menghitung ulang denda.",
    };
  }
}

export async function markInvoicePaidManuallyAction(
  rawInput: unknown
): Promise<InvoiceActionResult> {
  try {
    const actor = await requireActionActor(["OWNER", "MANAGER"]);
    const parsed = manualPaySchema.safeParse(rawInput);
    if (!parsed.success) {
      return { ok: false, message: "Data tagihan tidak valid." };
    }

    const invoice = await prisma.invoice.findUnique({
      where: { id: parsed.data.invoiceId },
    });

    if (!invoice) {
      return { ok: false, message: "Tagihan tidak ditemukan." };
    }
    if (invoice.status === "PAID") {
      return { ok: false, message: "Tagihan sudah berstatus Lunas." };
    }

    await prisma.$transaction(async (tx) => {
      await tx.invoice.update({
        where: { id: invoice.id },
        data: {
          status: "PAID",
          paidAt: new Date(),
          notes: parsed.data.note || invoice.notes,
        },
      });

      await tx.auditLog.create({
        data: {
          actorId: actor.id,
          actorName: actor.name,
          actorRole: actor.role,
          entityType: "Invoice",
          entityId: invoice.id,
          action: "MARK_PAID_MANUAL",
          previousValue: { status: invoice.status },
          newValue: { status: "PAID" },
          reason:
            parsed.data.note || "Pembayaran ditandai lunas secara manual.",
        },
      });
    });

    revalidatePath("/dashboard/tagihan");
    revalidatePath("/dashboard");
    return {
      ok: true,
      message: `Tagihan ${invoice.invoiceNumber} ditandai Lunas.`,
    };
  } catch (err) {
    return {
      ok: false,
      message:
        err instanceof Error ? err.message : "Gagal menandai tagihan lunas.",
    };
  }
}

export async function voidInvoiceAction(
  invoiceId: string
): Promise<InvoiceActionResult> {
  try {
    const actor = await requireActionActor(["OWNER", "MANAGER"]);
    const invoice = await prisma.invoice.findUnique({
      where: { id: invoiceId },
    });

    if (!invoice) {
      return { ok: false, message: "Tagihan tidak ditemukan." };
    }
    if (invoice.status === "PAID") {
      return {
        ok: false,
        message: "Tagihan yang sudah Lunas tidak dapat dibatalkan.",
      };
    }

    await prisma.$transaction(async (tx) => {
      await tx.invoice.update({
        where: { id: invoice.id },
        data: { status: "VOID" },
      });

      await tx.auditLog.create({
        data: {
          actorId: actor.id,
          actorName: actor.name,
          actorRole: actor.role,
          entityType: "Invoice",
          entityId: invoice.id,
          action: "VOID_INVOICE",
          previousValue: { status: invoice.status },
          newValue: { status: "VOID" },
        },
      });
    });

    revalidatePath("/dashboard/tagihan");
    revalidatePath("/dashboard");
    return {
      ok: true,
      message: `Tagihan ${invoice.invoiceNumber} dibatalkan.`,
    };
  } catch (err) {
    return {
      ok: false,
      message:
        err instanceof Error ? err.message : "Gagal membatalkan tagihan.",
    };
  }
}

export async function verifyPaymentAction(
  paymentId: string,
  decision: "APPROVED" | "REJECTED",
  rejectionReason?: string
): Promise<InvoiceActionResult> {
  try {
    const actor = await requireActionActor(["OWNER", "MANAGER"]);
    const payment = await prisma.payment.findUnique({
      where: { id: paymentId },
      include: { invoice: true },
    });

    if (!payment || payment.status !== "PENDING") {
      return {
        ok: false,
        message: "Pembayaran tidak ditemukan atau sudah diverifikasi.",
      };
    }

    const nextInvoiceStatus = decision === "APPROVED" ? "PAID" : "UNPAID";

    await prisma.$transaction(async (tx) => {
      await tx.payment.update({
        where: { id: payment.id },
        data: {
          status: decision,
          verifiedById: actor.id,
          verifiedAt: new Date(),
          rejectionReason:
            decision === "REJECTED"
              ? rejectionReason?.trim() || "Bukti transfer tidak valid."
              : null,
        },
      });

      await tx.invoice.update({
        where: { id: payment.invoiceId },
        data: {
          status: nextInvoiceStatus,
          paidAt: decision === "APPROVED" ? new Date() : null,
        },
      });

      await tx.auditLog.create({
        data: {
          actorId: actor.id,
          actorName: actor.name,
          actorRole: actor.role,
          entityType: "Invoice",
          entityId: payment.invoiceId,
          action:
            decision === "APPROVED" ? "VERIFY_PAYMENT" : "REJECT_PAYMENT",
          previousValue: { status: payment.invoice.status },
          newValue: { status: nextInvoiceStatus },
          reason: rejectionReason?.trim() || null,
        },
      });
    });

    revalidatePath("/dashboard/tagihan");
    revalidatePath("/dashboard");
    return {
      ok: true,
      message:
        decision === "APPROVED"
          ? `Pembayaran ${payment.invoice.invoiceNumber} disetujui (Lunas).`
          : `Pembayaran ${payment.invoice.invoiceNumber} ditolak.`,
    };
  } catch (err) {
    return {
      ok: false,
      message:
        err instanceof Error ? err.message : "Gagal memverifikasi pembayaran.",
    };
  }
}
