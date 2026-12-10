"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireActionActor } from "@/lib/auth-guard";
import { prisma } from "@/lib/prisma";

const settingsSchema = z.object({
  kosName: z.string().trim().min(2, "Nama kos minimal 2 karakter").max(100),
  address: z.string().trim().max(300).optional(),
  ownerPhone: z.string().trim().max(25).optional(),
  bankName: z.string().trim().min(2, "Nama bank wajib diisi").max(50),
  bankAccountNumber: z
    .string()
    .trim()
    .min(5, "Nomor rekening wajib diisi")
    .max(40),
  bankAccountHolder: z
    .string()
    .trim()
    .min(2, "Nama pemilik rekening wajib diisi")
    .max(100),
  lateFeePerDay: z.coerce.number().int().min(0),
  gracePeriodDays: z.coerce.number().int().min(0).max(30),
});

export async function updateKosSettingAction(rawInput: unknown) {
  try {
    const actor = await requireActionActor(["OWNER"]);
    const parsed = settingsSchema.safeParse(rawInput);
    if (!parsed.success) {
      return {
        ok: false,
        message:
          parsed.error.issues[0]?.message ?? "Data pengaturan tidak valid.",
      };
    }

    await prisma.kosSetting.upsert({
      where: { id: "default" },
      update: {
        ...parsed.data,
        address: parsed.data.address || null,
        ownerPhone: parsed.data.ownerPhone || null,
      },
      create: {
        id: "default",
        ...parsed.data,
        address: parsed.data.address || null,
        ownerPhone: parsed.data.ownerPhone || null,
      },
    });

    await prisma.auditLog.create({
      data: {
        actorId: actor.id,
        actorName: actor.name,
        actorRole: actor.role,
        entityType: "KosSetting",
        entityId: "default",
        action: "UPDATE_SETTINGS",
        newValue: {
          kosName: parsed.data.kosName,
          lateFeePerDay: parsed.data.lateFeePerDay,
        },
      },
    });

    revalidatePath("/dashboard/pengaturan");
    revalidatePath("/dashboard");
    return { ok: true, message: "Pengaturan kos berhasil disimpan." };
  } catch (err) {
    return {
      ok: false,
      message:
        err instanceof Error ? err.message : "Gagal menyimpan pengaturan.",
    };
  }
}
