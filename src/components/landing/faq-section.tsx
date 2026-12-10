"use client";

import * as React from "react";
import { ChevronDown } from "lucide-react";
import { SectionHeader } from "@/components/section-header";
import { cn } from "@/lib/utils";

const FAQ_ITEMS = [
  {
    q: "Apakah penghuni kos harus membuat akun atau mengunduh aplikasi?",
    a: "Tidak sama sekali. Penghuni cukup membuka link unik yang Anda kirim lewat WhatsApp untuk melihat tagihan, mengunggah bukti transfer, atau mengirim laporan kerusakan beserta foto.",
  },
  {
    q: "Apakah link unik penghuni aman dan tidak bisa ditebak orang lain?",
    a: "Ya. Setiap link menggunakan token acak minimal 32 karakter, memiliki masa berlaku, dan dapat Anda cabut atau perbarui sewaktu-waktu dari dashboard jika kontrak berakhir atau ponsel penghuni hilang.",
  },
  {
    q: "Apakah fitur Tagih via WhatsApp memerlukan langganan API WhatsApp berbayar?",
    a: "Tidak. KosTrack memanfaatkan tautan resmi wa.me dengan pesan yang sudah terisi otomatis (nama, kamar, nominal, jatuh tempo, dan link tagihan) sehingga gratis tanpa biaya bulanan pihak ketiga.",
  },
  {
    q: "Bagaimana jika tanggal masuk setiap penghuni berbeda?",
    a: "Tagihan bulanan dibuat otomatis mengikuti tanggal masuk masing-masing kontrak penghuni, lengkap dengan masa tenggang dan perhitungan denda keterlambatan sesuai pengaturan kos Anda.",
  },
  {
    q: "Bagaimana perlindungan data pribadi seperti NIK penghuni?",
    a: "Nomor NIK tidak pernah ditampilkan utuh di antarmuka daftar maupun link penghuni (disensor otomatis), dan seluruh perubahan status pembayaran dicatat pada audit log yang merekam siapa mengubah apa dan kapan.",
  },
  {
    q: "Bisakah staf atau penjaga kos ikut membantu tanpa akses penuh pemilik?",
    a: "Bisa. KosTrack mendukung hak akses berbasis peran (Pemilik, Pengelola, dan Staf) yang diverifikasi di sisi server pada setiap aksi penting.",
  },
];

/**
 * Seksi FAQ interaktif berbentuk akordeon.
 */
export function FaqSection() {
  const [openIndex, setOpenIndex] = React.useState<number | null>(0);

  return (
    <section id="faq" className="py-16 sm:py-24">
      <div className="container max-w-4xl">
        <SectionHeader
          eyebrow="Pertanyaan Umum"
          title={
            <>
              Hal yang Sering{" "}
              <span className="font-normal text-kt-primary">Ditanyakan</span>
            </>
          }
          description="Jawaban singkat seputar alur penghuni tanpa login, keamanan data, dan pengelolaan kos."
        />

        <div className="mt-10 space-y-3.5">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={item.q}
                className="overflow-hidden rounded-card border border-border/70 bg-kt-surface shadow-sm transition-shadow hover:shadow-soft"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
                >
                  <span className="font-heading text-base font-bold text-kt-text-primary sm:text-lg">
                    {item.q}
                  </span>
                  <ChevronDown
                    className={cn(
                      "h-5 w-5 shrink-0 text-kt-primary transition-transform duration-200",
                      isOpen && "rotate-180"
                    )}
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-border/50 px-6 pb-5 pt-3.5 text-sm leading-relaxed text-kt-text-secondary">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
