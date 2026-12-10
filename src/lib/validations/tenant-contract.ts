import { z } from "zod";

/**
 * Menormalkan nomor telepon Indonesia ke format 628xxx untuk kompatibilitas tautan wa.me.
 */
export function normalizeIndoPhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("0")) {
    return `62${digits.slice(1)}`;
  }
  if (digits.startsWith("8")) {
    return `62${digits}`;
  }
  return digits;
}

export const createContractSchema = z.object({
  roomId: z.string().min(1, "Pilih kamar terlebih dahulu"),
  fullName: z.string().trim().min(2, "Nama penghuni minimal 2 karakter").max(100),
  phone: z
    .string()
    .trim()
    .min(9, "Nomor WhatsApp minimal 9 digit")
    .max(20, "Nomor WhatsApp terlalu panjang"),
  nik: z
    .string()
    .trim()
    .regex(/^\d{16}$/, "NIK harus terdiri dari 16 digit angka"),
  emergencyName: z.string().trim().max(100).optional(),
  emergencyPhone: z.string().trim().max(20).optional(),
  occupation: z.string().trim().max(100).optional(),
  startDate: z.string().min(1, "Tanggal masuk wajib diisi"),
  durationMonths: z.coerce
    .number()
    .int("Durasi sewa harus bilangan bulat")
    .min(1, "Durasi minimal 1 bulan")
    .max(60, "Durasi maksimal 60 bulan"),
  monthlyRent: z.coerce
    .number()
    .int()
    .min(100000, "Harga sewa minimal Rp100.000"),
  depositAmount: z.coerce.number().int().min(0, "Deposit tidak boleh negatif"),
  notes: z.string().trim().max(500).optional(),
});

export const updateTenantSchema = z.object({
  fullName: z.string().trim().min(2, "Nama penghuni minimal 2 karakter").max(100),
  phone: z
    .string()
    .trim()
    .min(9, "Nomor WhatsApp minimal 9 digit")
    .max(20, "Nomor WhatsApp terlalu panjang"),
  emergencyName: z.string().trim().max(100).optional(),
  emergencyPhone: z.string().trim().max(20).optional(),
  occupation: z.string().trim().max(100).optional(),
  notes: z.string().trim().max(500).optional(),
});
