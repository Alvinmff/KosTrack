"use server";

import { HandoverType, ItemCondition } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireActionActor } from "@/lib/auth-guard";
import { prisma } from "@/lib/prisma";
import { uploadImageToSupabase } from "@/lib/supabase-storage";

const handoverItemSchema = z.object({
  areaName: z.string().trim().min(2),
  condition: z.nativeEnum(ItemCondition),
  deductionAmount: z.coerce.number().int().min(0),
  notes: z.string().trim().max(300).optional(),
});

const createHandoverSchema = z.object({
  contractId: z.string().min(1),
  type: z.nativeEnum(HandoverType),
  notes: z.string().trim().max(500).optional(),
  items: z.array(handoverItemSchema).min(1, "Minimal 1 item checklist"),
});

export async function createHandoverAction(formData: FormData) {
  try {
    const actor = await requireActionActor(["OWNER", "MANAGER", "STAFF"]);
    const rawItems = JSON.parse(String(formData.get("itemsJson") ?? "[]"));

    const parsed = createHandoverSchema.safeParse({
      contractId: formData.get("contractId"),
      type: formData.get("type"),
      notes: formData.get("notes") ?? undefined,
      items: rawItems,
    });

    if (!parsed.success) {
      return {
        ok: false,
        message:
          parsed.error.issues[0]?.message ?? "Data serah terima tidak valid.",
      };
    }

    const contract = await prisma.contract.findUnique({
      where: { id: parsed.data.contractId },
      select: { id: true, roomId: true, depositAmount: true },
    });

    if (!contract) {
      return { ok: false, message: "Kontrak tidak ditemukan." };
    }

    const totalDeduction = parsed.data.items.reduce(
      (sum, item) => sum + item.deductionAmount,
      0
    );
    const depositInitial = contract.depositAmount;
    const depositRefunded =
      parsed.data.type === "CHECK_OUT"
        ? Math.max(0, depositInitial - totalDeduction)
        : 0;

    let uploadedPhoto: { publicUrl: string; path: string } | null = null;
    const file = formData.get("photoFile");
    if (file instanceof File && file.size > 0) {
      uploadedPhoto = await uploadImageToSupabase(file, "handovers");
    }

    await prisma.handoverChecklist.create({
      data: {
        contractId: contract.id,
        roomId: contract.roomId,
        type: parsed.data.type,
        status: "PENDING_APPROVAL",
        depositInitial,
        depositDeduction: totalDeduction,
        depositRefunded,
        notes: parsed.data.notes || null,
        createdById: actor.id,
        items: {
          create: parsed.data.items.map((item) => ({
            areaName: item.areaName,
            condition: item.condition,
            deductionAmount: item.deductionAmount,
            notes: item.notes || null,
          })),
        },
        ...(uploadedPhoto
          ? {
              photos: {
                create: {
                  photoUrl: uploadedPhoto.publicUrl,
                  photoPath: uploadedPhoto.path,
                  caption: `Foto kondisi ${parsed.data.type}`,
                },
              },
            }
          : {}),
      },
    });

    revalidatePath("/dashboard/serah-terima");
    return {
      ok: true,
      message:
        "Checklist serah terima berhasil dibuat dan dikirim ke portal penghuni.",
    };
  } catch (err) {
    return {
      ok: false,
      message:
        err instanceof Error ? err.message : "Gagal membuat serah terima.",
    };
  }
}

export async function approveHandoverByOwnerAction(handoverId: string) {
  try {
    await requireActionActor(["OWNER", "MANAGER"]);
    await prisma.handoverChecklist.update({
      where: { id: handoverId },
      data: { status: "APPROVED" },
    });
    revalidatePath("/dashboard/serah-terima");
    return { ok: true, message: "Serah terima disetujui." };
  } catch (err) {
    return {
      ok: false,
      message:
        err instanceof Error ? err.message : "Gagal menyetujui serah terima.",
    };
  }
}
