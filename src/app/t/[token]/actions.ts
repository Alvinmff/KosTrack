"use server";

import { TicketCategory } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/rate-limit";
import { uploadImageToSupabase } from "@/lib/supabase-storage";

export interface PortalActionResult {
  ok: boolean;
  message: string;
}

const ticketSchema = z.object({
  title: z.string().trim().min(3, "Judul keluhan minimal 3 karakter").max(120),
  description: z
    .string()
    .trim()
    .min(5, "Deskripsi minimal 5 karakter")
    .max(1000),
  category: z.nativeEnum(TicketCategory),
});

async function getClientIp(): Promise<string> {
  const hdrs = await headers();
  return hdrs.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
}

async function validateActiveToken(token: string) {
  if (!token || token.length < 32) return null;
  const record = await prisma.tenantToken.findUnique({
    where: { token },
    include: {
      contract: {
        include: {
          room: { select: { id: true, code: true } },
          tenant: { select: { id: true, fullName: true } },
        },
      },
    },
  });

  if (
    !record ||
    record.revokedAt !== null ||
    record.expiresAt <= new Date() ||
    record.contract.status !== "ACTIVE"
  ) {
    return null;
  }

  return record;
}

export async function submitPaymentProofAction(
  token: string,
  formData: FormData
): Promise<PortalActionResult> {
  try {
    const ip = await getClientIp();
    const rl = checkRateLimit(`pay:${ip}:${token.slice(0, 12)}`, 10, 60_000);
    if (!rl.allowed) {
      return {
        ok: false,
        message: `Terlalu banyak percobaan. Coba lagi dalam ${rl.retryAfterSeconds} detik.`,
      };
    }

    const tokenRecord = await validateActiveToken(token);
    if (!tokenRecord) {
      return { ok: false, message: "Link akses tidak valid atau sudah kedaluwarsa." };
    }

    const invoiceId = String(formData.get("invoiceId") ?? "");
    const transferNote = String(formData.get("transferNote") ?? "").trim();
    const file = formData.get("proofFile");

    if (!invoiceId) {
      return { ok: false, message: "Tagihan tidak ditemukan." };
    }
    if (!(file instanceof File) || file.size === 0) {
      return { ok: false, message: "Pilih foto bukti transfer terlebih dahulu." };
    }

    const invoice = await prisma.invoice.findFirst({
      where: {
        id: invoiceId,
        contractId: tokenRecord.contractId,
        status: "UNPAID",
      },
    });

    if (!invoice) {
      return {
        ok: false,
        message: "Tagihan sudah dibayar atau sedang menunggu verifikasi.",
      };
    }

    const uploaded = await uploadImageToSupabase(file, "payments");

    await prisma.$transaction(async (tx) => {
      await tx.payment.create({
        data: {
          invoiceId: invoice.id,
          amount: invoice.totalAmount,
          transferNote: transferNote || null,
          proofUrl: uploaded.publicUrl,
          proofPath: uploaded.path,
          status: "PENDING",
        },
      });

      await tx.invoice.update({
        where: { id: invoice.id },
        data: { status: "PENDING_VERIFICATION" },
      });

      await tx.auditLog.create({
        data: {
          actorName: tokenRecord.contract.tenant.fullName,
          actorRole: "TENANT_PORTAL",
          entityType: "Invoice",
          entityId: invoice.id,
          action: "UPLOAD_PAYMENT_PROOF",
          previousValue: { status: "UNPAID" },
          newValue: { status: "PENDING_VERIFICATION" },
          ipAddress: ip,
        },
      });
    });

    revalidatePath(`/t/${token}`);
    revalidatePath("/dashboard/tagihan");
    revalidatePath("/dashboard");
    return {
      ok: true,
      message: "Bukti transfer berhasil diunggah! Menunggu verifikasi pemilik kos.",
    };
  } catch (err) {
    return {
      ok: false,
      message:
        err instanceof Error ? err.message : "Gagal mengunggah bukti transfer.",
    };
  }
}

export async function submitTenantTicketAction(
  token: string,
  formData: FormData
): Promise<PortalActionResult> {
  try {
    const ip = await getClientIp();
    const rl = checkRateLimit(`ticket:${ip}:${token.slice(0, 12)}`, 10, 60_000);
    if (!rl.allowed) {
      return {
        ok: false,
        message: `Terlalu banyak percobaan. Coba lagi dalam ${rl.retryAfterSeconds} detik.`,
      };
    }

    const tokenRecord = await validateActiveToken(token);
    if (!tokenRecord) {
      return { ok: false, message: "Link akses tidak valid atau sudah kedaluwarsa." };
    }

    const parsed = ticketSchema.safeParse({
      title: formData.get("title"),
      description: formData.get("description"),
      category: formData.get("category"),
    });

    if (!parsed.success) {
      return {
        ok: false,
        message: parsed.error.issues[0]?.message ?? "Data komplain tidak valid.",
      };
    }

    let photoUrl: string | null = null;
    let photoPath: string | null = null;
    const file = formData.get("photoFile");
    if (file instanceof File && file.size > 0) {
      const uploaded = await uploadImageToSupabase(file, "tickets");
      photoUrl = uploaded.publicUrl;
      photoPath = uploaded.path;
    }

    await prisma.ticket.create({
      data: {
        roomId: tokenRecord.contract.room.id,
        contractId: tokenRecord.contractId,
        title: parsed.data.title,
        description: parsed.data.description,
        category: parsed.data.category,
        photoUrl,
        photoPath,
        status: "REPORTED",
      },
    });

    revalidatePath(`/t/${token}`);
    revalidatePath("/dashboard/komplain");
    revalidatePath("/dashboard");
    return {
      ok: true,
      message: "Laporan kerusakan berhasil dikirim ke pengelola kos.",
    };
  } catch (err) {
    return {
      ok: false,
      message:
        err instanceof Error ? err.message : "Gagal mengirim laporan komplain.",
    };
  }
}

export async function approveHandoverByTenantAction(
  token: string,
  handoverId: string,
  note: string
): Promise<PortalActionResult> {
  try {
    const ip = await getClientIp();
    const rl = checkRateLimit(`handover:${ip}:${token.slice(0, 12)}`, 10, 60_000);
    if (!rl.allowed) {
      return {
        ok: false,
        message: `Terlalu banyak percobaan. Coba lagi dalam ${rl.retryAfterSeconds} detik.`,
      };
    }

    const tokenRecord = await validateActiveToken(token);
    if (!tokenRecord) {
      return { ok: false, message: "Link akses tidak valid." };
    }

    const handover = await prisma.handoverChecklist.findFirst({
      where: {
        id: handoverId,
        contractId: tokenRecord.contractId,
        status: "PENDING_APPROVAL",
      },
    });

    if (!handover) {
      return {
        ok: false,
        message: "Checklist serah terima tidak ditemukan atau sudah disetujui.",
      };
    }

    await prisma.handoverChecklist.update({
      where: { id: handover.id },
      data: {
        status: "APPROVED",
        tenantAgreedAt: new Date(),
        tenantAgreementNote: note.trim() || "Disetujui oleh penghuni melalui portal.",
      },
    });

    revalidatePath(`/t/${token}`);
    revalidatePath("/dashboard/serah-terima");
    return {
      ok: true,
      message: "Persetujuan serah terima kamar berhasil disimpan.",
    };
  } catch (err) {
    return {
      ok: false,
      message:
        err instanceof Error ? err.message : "Gagal menyetujui serah terima.",
    };
  }
}
