"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireActionActor } from "@/lib/auth-guard";
import { prisma } from "@/lib/prisma";

export interface FinanceActionResult {
  ok: boolean;
  message: string;
}

const transactionSchema = z.object({
  type: z.enum(["INCOME", "EXPENSE"]),
  category: z.enum([
    "ROOM_RENT",
    "DEPOSIT",
    "OTHER_INCOME",
    "UTILITIES",
    "SALARY",
    "MAINTENANCE",
    "SUPPLIES",
    "INTERNET",
    "CLEANING",
    "TAX",
    "INSURANCE",
    "DEPOSIT_REFUND",
    "OTHER_EXPENSE",
  ]),
  amount: z.coerce.number().int().positive("Jumlah harus lebih dari 0"),
  transactionDate: z.string().min(1, "Tanggal transaksi wajib diisi"),
  description: z.string().trim().max(300).optional(),
  isFixedCost: z.boolean().optional(),
});

const recurringSchema = z.object({
  name: z.string().trim().min(2, "Nama biaya wajib diisi").max(100),
  category: z.enum([
    "UTILITIES",
    "SALARY",
    "MAINTENANCE",
    "SUPPLIES",
    "INTERNET",
    "CLEANING",
    "TAX",
    "INSURANCE",
    "OTHER_EXPENSE",
  ]),
  amount: z.coerce.number().int().positive("Jumlah harus lebih dari 0"),
  dayOfMonth: z.coerce.number().int().min(1).max(31),
});

function addMonths(date: Date, months: number): Date {
  const result = new Date(date);
  result.setMonth(result.getMonth() + months);
  return result;
}

export async function createFinanceTransactionAction(rawInput: unknown): Promise<FinanceActionResult> {
  try {
    const actor = await requireActionActor(["OWNER", "MANAGER"]);
    const parsed = transactionSchema.safeParse(rawInput);
    if (!parsed.success) {
      return { ok: false, message: parsed.error.issues[0]?.message ?? "Data keuangan tidak valid." };
    }

    const date = new Date(`${parsed.data.transactionDate}T12:00:00`);
    if (Number.isNaN(date.getTime())) {
      return { ok: false, message: "Tanggal transaksi tidak valid." };
    }

    await prisma.financeTransaction.create({
      data: {
        type: parsed.data.type,
        category: parsed.data.category,
        amount: parsed.data.amount,
        transactionDate: date,
        description: parsed.data.description || null,
        isFixedCost: parsed.data.isFixedCost ?? false,
        createdById: actor.id,
      },
    });

    await prisma.auditLog.create({
      data: {
        actorId: actor.id,
        actorName: actor.name,
        actorRole: actor.role,
        entityType: "FinanceTransaction",
        entityId: "new",
        action: "CREATE_FINANCE_TRANSACTION",
        newValue: {
          type: parsed.data.type,
          category: parsed.data.category,
          amount: parsed.data.amount,
        },
      },
    });

    revalidatePath("/dashboard/keuangan");
    revalidatePath("/dashboard");
    return { ok: true, message: "Transaksi keuangan berhasil dicatat." };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "Gagal mencatat transaksi." };
  }
}

export async function deleteFinanceTransactionAction(transactionId: string): Promise<FinanceActionResult> {
  try {
    const actor = await requireActionActor(["OWNER", "MANAGER"]);
    const transaction = await prisma.financeTransaction.findUnique({ where: { id: transactionId } });
    if (!transaction) return { ok: false, message: "Transaksi tidak ditemukan." };

    await prisma.$transaction(async (tx) => {
      await tx.financeTransaction.delete({ where: { id: transactionId } });
      await tx.auditLog.create({
        data: {
          actorId: actor.id,
          actorName: actor.name,
          actorRole: actor.role,
          entityType: "FinanceTransaction",
          entityId: transactionId,
          action: "DELETE_FINANCE_TRANSACTION",
          previousValue: {
            type: transaction.type,
            category: transaction.category,
            amount: transaction.amount,
          },
        },
      });
    });

    revalidatePath("/dashboard/keuangan");
    revalidatePath("/dashboard");
    return { ok: true, message: "Transaksi berhasil dihapus." };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "Gagal menghapus transaksi." };
  }
}

export async function createRecurringExpenseAction(rawInput: unknown): Promise<FinanceActionResult> {
  try {
    const actor = await requireActionActor(["OWNER", "MANAGER"]);
    const parsed = recurringSchema.safeParse(rawInput);
    if (!parsed.success) {
      return { ok: false, message: parsed.error.issues[0]?.message ?? "Data biaya tetap tidak valid." };
    }

    const now = new Date();
    const dueDate = new Date(now.getFullYear(), now.getMonth(), Math.min(parsed.data.dayOfMonth, new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate()), 12, 0, 0);

    await prisma.financeRecurringExpense.create({
      data: {
        name: parsed.data.name,
        category: parsed.data.category,
        amount: parsed.data.amount,
        dayOfMonth: parsed.data.dayOfMonth,
        nextDueDate: dueDate,
        createdById: actor.id,
      },
    });

    revalidatePath("/dashboard/keuangan");
    return { ok: true, message: "Biaya tetap berhasil ditambahkan." };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "Gagal menambah biaya tetap." };
  }
}

export async function deleteRecurringExpenseAction(templateId: string): Promise<FinanceActionResult> {
  try {
    await requireActionActor(["OWNER", "MANAGER"]);
    await prisma.financeRecurringExpense.delete({ where: { id: templateId } });
    revalidatePath("/dashboard/keuangan");
    return { ok: true, message: "Template biaya tetap dihapus." };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "Gagal menghapus biaya tetap." };
  }
}

export async function generateRecurringExpensesAction(rawInput: unknown): Promise<FinanceActionResult> {
  try {
    const actor = await requireActionActor(["OWNER", "MANAGER"]);
    const parsed = z.object({ periodMonth: z.coerce.number().min(1).max(12), periodYear: z.coerce.number().min(2020).max(2100) }).safeParse(rawInput);
    if (!parsed.success) return { ok: false, message: "Periode tidak valid." };

    const { periodMonth, periodYear } = parsed.data;
    const templates = await prisma.financeRecurringExpense.findMany({ where: { active: true } });
    const lastDay = new Date(periodYear, periodMonth, 0).getDate();
    let createdCount = 0;

    await prisma.$transaction(async (tx) => {
      for (const template of templates) {
        const recurringKey = `${template.id}-${periodYear}-${String(periodMonth).padStart(2, "0")}`;
        const exists = await tx.financeTransaction.findUnique({ where: { recurringKey } });
        if (exists) continue;

        const dueDate = new Date(periodYear, periodMonth - 1, Math.min(template.dayOfMonth, lastDay), 12, 0, 0);
        await tx.financeTransaction.create({
          data: {
            type: "EXPENSE",
            category: template.category,
            amount: template.amount,
            transactionDate: dueDate,
            description: template.name,
            isFixedCost: true,
            recurringKey,
            createdById: actor.id,
          },
        });

        await tx.financeRecurringExpense.update({
          where: { id: template.id },
          data: { nextDueDate: addMonths(dueDate, 1) },
        });
        createdCount += 1;
      }
    });

    revalidatePath("/dashboard/keuangan");
    revalidatePath("/dashboard");
    return { ok: true, message: `${createdCount} biaya tetap dicatat untuk periode ${periodMonth}/${periodYear}.` };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "Gagal mencatat biaya tetap." };
  }
}
