"use server";

import { revalidatePath } from "next/cache";
import { requireActionActor } from "@/lib/auth-guard";
import { prisma } from "@/lib/prisma";
import { parseFacilities, roomFormSchema } from "@/lib/validations/room";

export interface ActionResult {
  ok: boolean;
  message: string;
}

export async function createRoomAction(
  rawInput: unknown
): Promise<ActionResult> {
  try {
    const actor = await requireActionActor(["OWNER", "MANAGER"]);
    const parsed = roomFormSchema.safeParse(rawInput);
    if (!parsed.success) {
      return {
        ok: false,
        message: parsed.error.issues[0]?.message ?? "Data kamar tidak valid.",
      };
    }

    const code = parsed.data.code.toUpperCase();
    const existing = await prisma.room.findUnique({ where: { code } });
    if (existing) {
      return { ok: false, message: `Kode kamar ${code} sudah terdaftar.` };
    }

    const room = await prisma.room.create({
      data: {
        code,
        floor: parsed.data.floor,
        monthlyPrice: parsed.data.monthlyPrice,
        facilities: parseFacilities(parsed.data.facilitiesText),
        status: parsed.data.status,
        description: parsed.data.description || null,
      },
    });

    await prisma.auditLog.create({
      data: {
        actorId: actor.id,
        actorName: actor.name,
        actorRole: actor.role,
        entityType: "Room",
        entityId: room.id,
        action: "CREATE_ROOM",
        newValue: { code: room.code, monthlyPrice: room.monthlyPrice },
      },
    });

    revalidatePath("/dashboard/kamar");
    revalidatePath("/dashboard");
    return { ok: true, message: `Kamar ${room.code} berhasil ditambahkan.` };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "Gagal menambah kamar.",
    };
  }
}

export async function updateRoomAction(
  roomId: string,
  rawInput: unknown
): Promise<ActionResult> {
  try {
    const actor = await requireActionActor(["OWNER", "MANAGER"]);
    const parsed = roomFormSchema.safeParse(rawInput);
    if (!parsed.success) {
      return {
        ok: false,
        message: parsed.error.issues[0]?.message ?? "Data kamar tidak valid.",
      };
    }

    const current = await prisma.room.findUnique({
      where: { id: roomId },
      include: {
        contracts: {
          where: { status: "ACTIVE" },
          select: { id: true },
        },
      },
    });

    if (!current) {
      return { ok: false, message: "Kamar tidak ditemukan." };
    }

    // Mencegah kamar yang masih memiliki kontrak aktif diubah menjadi Kosong secara manual
    if (current.contracts.length > 0 && parsed.data.status === "AVAILABLE") {
      return {
        ok: false,
        message:
          "Kamar masih memiliki kontrak aktif. Akhiri kontrak terlebih dahulu sebelum menandai Kosong.",
      };
    }

    const code = parsed.data.code.toUpperCase();
    if (code !== current.code) {
      const duplicate = await prisma.room.findUnique({ where: { code } });
      if (duplicate) {
        return { ok: false, message: `Kode kamar ${code} sudah dipakai.` };
      }
    }

    const updated = await prisma.room.update({
      where: { id: roomId },
      data: {
        code,
        floor: parsed.data.floor,
        monthlyPrice: parsed.data.monthlyPrice,
        facilities: parseFacilities(parsed.data.facilitiesText),
        status: parsed.data.status,
        description: parsed.data.description || null,
      },
    });

    await prisma.auditLog.create({
      data: {
        actorId: actor.id,
        actorName: actor.name,
        actorRole: actor.role,
        entityType: "Room",
        entityId: updated.id,
        action: "UPDATE_ROOM",
        previousValue: {
          status: current.status,
          monthlyPrice: current.monthlyPrice,
        },
        newValue: {
          status: updated.status,
          monthlyPrice: updated.monthlyPrice,
        },
      },
    });

    revalidatePath("/dashboard/kamar");
    revalidatePath("/dashboard");
    return { ok: true, message: `Kamar ${updated.code} berhasil diperbarui.` };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "Gagal memperbarui kamar.",
    };
  }
}

export async function deleteRoomAction(roomId: string): Promise<ActionResult> {
  try {
    const actor = await requireActionActor(["OWNER", "MANAGER"]);
    const room = await prisma.room.findUnique({
      where: { id: roomId },
      include: { _count: { select: { contracts: true } } },
    });

    if (!room) {
      return { ok: false, message: "Kamar tidak ditemukan." };
    }

    if (room._count.contracts > 0) {
      return {
        ok: false,
        message:
          "Kamar tidak dapat dihapus karena memiliki riwayat kontrak penghuni.",
      };
    }

    await prisma.room.delete({ where: { id: roomId } });

    await prisma.auditLog.create({
      data: {
        actorId: actor.id,
        actorName: actor.name,
        actorRole: actor.role,
        entityType: "Room",
        entityId: roomId,
        action: "DELETE_ROOM",
        previousValue: { code: room.code },
      },
    });

    revalidatePath("/dashboard/kamar");
    revalidatePath("/dashboard");
    return { ok: true, message: `Kamar ${room.code} berhasil dihapus.` };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "Gagal menghapus kamar.",
    };
  }
}
