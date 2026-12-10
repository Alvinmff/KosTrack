import { RoomStatus } from "@prisma/client";
import { z } from "zod";

export const roomFormSchema = z.object({
  code: z
    .string()
    .trim()
    .min(2, "Kode kamar minimal 2 karakter")
    .max(20, "Kode kamar maksimal 20 karakter"),
  floor: z.coerce
    .number()
    .int("Lantai harus berupa bilangan bulat")
    .min(1, "Lantai minimal 1")
    .max(20, "Lantai maksimal 20"),
  monthlyPrice: z.coerce
    .number()
    .int("Harga sewa harus berupa angka bulat")
    .min(100000, "Harga sewa minimal Rp100.000"),
  facilitiesText: z.string().trim().min(2, "Isi minimal 1 fasilitas"),
  status: z.nativeEnum(RoomStatus),
  description: z.string().trim().max(500).optional(),
});

export type RoomFormInput = z.infer<typeof roomFormSchema>;

export function parseFacilities(facilitiesText: string): string[] {
  return facilitiesText
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}
