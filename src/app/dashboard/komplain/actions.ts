"use server";

import { TicketStatus } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireActionActor } from "@/lib/auth-guard";
import { prisma } from "@/lib/prisma";

const updateTicketSchema = z.object({
  ticketId: z.string().min(1),
  status: z.nativeEnum(TicketStatus),
  resolutionNotes: z.string().trim().max(500).optional(),
});

export async function updateTicketStatusAction(rawInput: unknown) {
  try {
    const actor = await requireActionActor(["OWNER", "MANAGER", "STAFF"]);
    const parsed = updateTicketSchema.safeParse(rawInput);
    if (!parsed.success) {
      return { ok: false, message: "Data pembaruan tiket tidak valid." };
    }

    const { ticketId, status, resolutionNotes } = parsed.data;
    const ticket = await prisma.ticket.findUnique({ where: { id: ticketId } });
    if (!ticket) {
      return { ok: false, message: "Tiket komplain tidak ditemukan." };
    }

    await prisma.ticket.update({
      where: { id: ticketId },
      data: {
        status,
        assignedToId: actor.id,
        resolutionNotes: resolutionNotes || ticket.resolutionNotes,
        resolvedAt: status === "RESOLVED" ? new Date() : null,
      },
    });

    revalidatePath("/dashboard/komplain");
    revalidatePath("/dashboard");
    return { ok: true, message: "Status tiket komplain berhasil diperbarui." };
  } catch (err) {
    return {
      ok: false,
      message:
        err instanceof Error ? err.message : "Gagal memperbarui status tiket.",
    };
  }
}
