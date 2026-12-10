import { z } from "zod";

export const generateInvoicesSchema = z.object({
  periodMonth: z.coerce.number().int().min(1).max(12),
  periodYear: z.coerce.number().int().min(2020).max(2100),
});

export const manualPaySchema = z.object({
  invoiceId: z.string().min(1),
  note: z.string().trim().max(300).optional(),
});
