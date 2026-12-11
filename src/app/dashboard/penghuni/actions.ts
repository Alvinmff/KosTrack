"use server";

import crypto from "crypto";
import { revalidatePath } from "next/cache";
import { requireActionActor } from "@/lib/auth-guard";
import { computeDueDate } from "@/lib/billing";
import { prisma } from "@/lib/prisma";
import {
  createContractSchema,
  normalizeIndoPhone,
  updateTenantSchema,
} from "@/lib/validations/tenant-contract";

export interface TenantActionResult {
  ok: boolean;
  message: string;
}

function addMonths(date: Date, months: number): Date {
  const result = new Date(date);
  result.setMonth(result.getMonth() + months);
  return result;
}

export async function createTenantContractAction(
  rawInput: unknown
): Promise<TenantActionResult> {
  try {
    const actor = await requireActionActor(["OWNER", "MANAGER"]);
    const parsed = createContractSchema.safeParse(rawInput);
    if (!parsed.success) {
      return {
        ok: false,
        message:
          parsed.error.issues[0]?.message ?? "Data penghuni/kontrak tidak valid.",
      };
    }

    const data = parsed.data;
    const startDate = new Date(data.startDate);
    if (Number.isNaN(startDate.getTime())) {
      return { ok: false, message: "Format tanggal masuk tidak valid." };
    }

    const endDate = addMonths(startDate, data.durationMonths);
    const billingDay = startDate.getDate();
    const tokenString = crypto.randomBytes(32).toString("hex"); // 64 karakter acak
    const tokenExpiry = new Date(endDate.getTime() + 30 * 24 * 60 * 60 * 1000);

    const room = await prisma.room.findUnique({
      where: { id: data.roomId },
      include: {
        contracts: { where: { status: "ACTIVE" }, select: { id: true } },
      },
    });

    if (!room) {
      return { ok: false, message: "Kamar tidak ditemukan." };
    }
    if (room.status !== "AVAILABLE" || room.contracts.length > 0) {
      return {
        ok: false,
        message: `Kamar ${room.code} sedang tidak tersedia untuk kontrak baru.`,
      };
    }

    await prisma.$transaction(async (tx) => {
      const tenant = await tx.tenant.create({
        data: {
          fullName: data.fullName,
          phone: normalizeIndoPhone(data.phone),
          nik: data.nik,
          emergencyName: data.emergencyName || null,
          emergencyPhone: data.emergencyPhone
            ? normalizeIndoPhone(data.emergencyPhone)
            : null,
          occupation: data.occupation || null,
          notes: data.notes || null,
        },
      });

      const contract = await tx.contract.create({
        data: {
          roomId: room.id,
          tenantId: tenant.id,
          startDate,
          durationMonths: data.durationMonths,
          endDate,
          monthlyRent: data.monthlyRent,
          depositAmount: data.depositAmount,
          billingDay,
          status: "ACTIVE",
          notes: data.notes || null,
        },
      });

      await tx.tenantToken.create({
        data: {
          token: tokenString,
          contractId: contract.id,
          expiresAt: tokenExpiry,
        },
      });

      await tx.room.update({
        where: { id: room.id },
        data: { status: "OCCUPIED" },
      });

      const periodMonth = startDate.getMonth() + 1;
      const periodYear = startDate.getFullYear();
      const cleanRoomCode = room.code.replace(/[^A-Za-z0-9]/g, "");
      const invoiceNumber = `INV-${periodYear}${String(periodMonth).padStart(
        2,
        "0"
      )}-${cleanRoomCode}-${contract.id.slice(-4).toUpperCase()}`;

      await tx.invoice.create({
        data: {
          invoiceNumber,
          contractId: contract.id,
          periodMonth,
          periodYear,
          dueDate: computeDueDate(periodYear, periodMonth, billingDay),
          baseAmount: data.monthlyRent,
          lateFee: 0,
          totalAmount: data.monthlyRent,
          status: "UNPAID",
        },
      });

      await tx.auditLog.create({
        data: {
          actorId: actor.id,
          actorName: actor.name,
          actorRole: actor.role,
          entityType: "Contract",
          entityId: contract.id,
          action: "CREATE_CONTRACT",
          newValue: {
            roomCode: room.code,
            tenantName: tenant.fullName,
            monthlyRent: data.monthlyRent,
          },
        },
      });
    });

    revalidatePath("/dashboard/penghuni");
    revalidatePath("/dashboard/kamar");
    revalidatePath("/dashboard");
    revalidatePath("/dashboard/tagihan");
    return {
      ok: true,
      message: `Kontrak untuk ${data.fullName} di kamar ${room.code} berhasil dibuat.`,
    };
  } catch (err) {
    return {
      ok: false,
      message:
        err instanceof Error ? err.message : "Gagal membuat kontrak penghuni.",
    };
  }
}

export async function updateTenantAction(
  tenantId: string,
  rawInput: unknown
): Promise<TenantActionResult> {
  try {
    const actor = await requireActionActor(["OWNER", "MANAGER"]);
    const parsed = updateTenantSchema.safeParse(rawInput);
    if (!parsed.success) {
      return {
        ok: false,
        message: parsed.error.issues[0]?.message ?? "Data penghuni tidak valid.",
      };
    }

    const data = parsed.data;
    const updated = await prisma.tenant.update({
      where: { id: tenantId },
      data: {
        fullName: data.fullName,
        phone: normalizeIndoPhone(data.phone),
        emergencyName: data.emergencyName || null,
        emergencyPhone: data.emergencyPhone
          ? normalizeIndoPhone(data.emergencyPhone)
          : null,
        occupation: data.occupation || null,
        notes: data.notes || null,
      },
    });

    await prisma.auditLog.create({
      data: {
        actorId: actor.id,
        actorName: actor.name,
        actorRole: actor.role,
        entityType: "Tenant",
        entityId: updated.id,
        action: "UPDATE_TENANT",
        newValue: { fullName: updated.fullName, phone: updated.phone },
      },
    });

    revalidatePath("/dashboard/penghuni");
    revalidatePath("/dashboard/tagihan");
    return {
      ok: true,
      message: `Data penghuni ${updated.fullName} berhasil diperbarui.`,
    };
  } catch (err) {
    return {
      ok: false,
      message:
        err instanceof Error ? err.message : "Gagal memperbarui data penghuni.",
    };
  }
}

export async function endContractAction(
  contractId: string
): Promise<TenantActionResult> {
  try {
    const actor = await requireActionActor(["OWNER", "MANAGER"]);
    const contract = await prisma.contract.findUnique({
      where: { id: contractId },
      include: {
        room: { select: { id: true, code: true } },
        tenant: { select: { fullName: true } },
      },
    });

    if (!contract) {
      return { ok: false, message: "Kontrak tidak ditemukan." };
    }
    if (contract.status !== "ACTIVE") {
      return { ok: false, message: "Kontrak sudah tidak aktif." };
    }

    await prisma.$transaction(async (tx) => {
      await tx.contract.update({
        where: { id: contractId },
        data: { status: "ENDED" },
      });

      // Cabut seluruh token akses penghuni saat kontrak berakhir
      await tx.tenantToken.updateMany({
        where: { contractId, revokedAt: null },
        data: { revokedAt: new Date() },
      });

      await tx.room.update({
        where: { id: contract.roomId },
        data: { status: "AVAILABLE" },
      });

      await tx.auditLog.create({
        data: {
          actorId: actor.id,
          actorName: actor.name,
          actorRole: actor.role,
          entityType: "Contract",
          entityId: contractId,
          action: "END_CONTRACT",
          previousValue: { status: "ACTIVE" },
          newValue: { status: "ENDED", roomCode: contract.room.code },
        },
      });
    });

    revalidatePath("/dashboard/penghuni");
    revalidatePath("/dashboard/kamar");
    revalidatePath("/dashboard");
    revalidatePath("/dashboard/tagihan");
    return {
      ok: true,
      message: `Kontrak ${contract.tenant.fullName} (Kamar ${contract.room.code}) telah diakhiri dan token dicabut.`,
    };
  } catch (err) {
    return {
      ok: false,
      message:
        err instanceof Error ? err.message : "Gagal mengakhiri kontrak.",
    };
  }
}

export async function regenerateTenantTokenAction(
  contractId: string
): Promise<TenantActionResult> {
  try {
    const actor = await requireActionActor(["OWNER", "MANAGER"]);
    const contract = await prisma.contract.findUnique({
      where: { id: contractId },
      select: { id: true, status: true, endDate: true },
    });

    if (!contract || contract.status !== "ACTIVE") {
      return {
        ok: false,
        message: "Token hanya dapat dibuat ulang untuk kontrak aktif.",
      };
    }

    const newToken = crypto.randomBytes(32).toString("hex");
    const expiresAt = new Date(
      Math.max(contract.endDate.getTime(), Date.now()) + 30 * 24 * 60 * 60 * 1000
    );

    await prisma.$transaction(async (tx) => {
      await tx.tenantToken.updateMany({
        where: { contractId, revokedAt: null },
        data: { revokedAt: new Date() },
      });

      await tx.tenantToken.create({
        data: {
          token: newToken,
          contractId,
          expiresAt,
        },
      });

      await tx.auditLog.create({
        data: {
          actorId: actor.id,
          actorName: actor.name,
          actorRole: actor.role,
          entityType: "TenantToken",
          entityId: contractId,
          action: "REGENERATE_TOKEN",
          reason: "Token lama dicabut dan diganti token baru.",
        },
      });
    });

    revalidatePath("/dashboard/penghuni");
    return {
      ok: true,
      message: "Link unik penghuni berhasil diperbarui. Link lama sudah dicabut.",
    };
  } catch (err) {
    return {
      ok: false,
      message:
        err instanceof Error ? err.message : "Gagal memperbarui token akses.",
    };
  }
}
