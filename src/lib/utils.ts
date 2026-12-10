import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Menggabungkan class Tailwind CSS secara aman tanpa konflik.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Memformat angka ke mata uang Rupiah (IDR).
 */
export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Menyensor NIK agar tidak tampil penuh di UI (hanya 4 digit awal & 4 digit akhir).
 */
export function maskNik(nik: string | null | undefined): string {
  if (!nik) return "-";
  const cleaned = nik.trim();
  if (cleaned.length <= 8) return "*".repeat(cleaned.length);
  return `${cleaned.slice(0, 4)}${"*".repeat(cleaned.length - 8)}${cleaned.slice(-4)}`;
}
