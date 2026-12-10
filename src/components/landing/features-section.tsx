import {
  Check,
  ClipboardCheck,
  FileCheck2,
  MessageCircle,
  Sparkles,
  Wrench,
} from "lucide-react";
import { SectionHeader } from "@/components/section-header";

/**
 * Seksi 4 kartu fitur berwarna berbeda, masing-masing dengan daftar poin dan potongan tampilan layar.
 */
export function FeaturesSection() {
  return (
    <section id="fitur" className="py-16 sm:py-24">
      <div className="container">
        <SectionHeader
          eyebrow="Fitur Utama KosTrack"
          title={
            <>
              Empat Pilar Operasional{" "}
              <span className="font-normal text-kt-primary">
                Kos yang Terukur
              </span>
            </>
          }
          description="Setiap fitur dibuat ringkas untuk kebutuhan sehari-hari pemilik, pengelola, dan penghuni kos."
        />

        <div className="mt-12 grid gap-7 lg:grid-cols-2">
          {/* Kartu 1: Teal Muda */}
          <article className="flex flex-col justify-between overflow-hidden rounded-card-lg bg-kt-primary-light p-7 text-kt-primary-dark shadow-soft dark:bg-[#143937] dark:text-emerald-50 sm:p-8">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3.5 py-1 text-xs font-bold text-kt-primary-dark dark:bg-emerald-950/70 dark:text-emerald-200">
                <Sparkles className="h-3.5 w-3.5" />
                Tagihan & Halaman Hari Ini
              </span>
              <h3 className="mt-4 font-heading text-2xl font-extrabold">
                Tagihan Bulanan Otomatis & Ringkasan Harian
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm font-medium opacity-90">
                <li className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-kt-primary dark:text-emerald-300" />
                  Jatuh tempo otomatis mengikuti tanggal masuk tiap penghuni.
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-kt-primary dark:text-emerald-300" />
                  Status jelas: Belum Bayar, Menunggu Verifikasi, dan Lunas plus denda keterlambatan.
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-kt-primary dark:text-emerald-300" />
                  Halaman Hari Ini merangkum tagihan jatuh tempo, kontrak hampir habis, dan kamar kosong.
                </li>
              </ul>
            </div>

            {/* Potongan Tampilan Layar */}
            <div className="mt-7 rounded-3xl border border-white/60 bg-kt-surface p-4 text-kt-text-primary shadow-soft dark:border-emerald-800/60">
              <div className="flex items-center justify-between border-b border-border/60 pb-2.5">
                <span className="font-serif text-base font-semibold">
                  Tagihan Bulan Ini
                </span>
                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                  1 Menunggu Verifikasi
                </span>
              </div>
              <div className="mt-3 space-y-2 text-xs">
                <div className="flex items-center justify-between rounded-xl bg-background px-3 py-2">
                  <span className="font-semibold">A-101 • Raka Pratama</span>
                  <span className="font-bold text-kt-danger">Rp1.500.000</span>
                </div>
                <div className="flex items-center justify-between rounded-xl bg-background px-3 py-2">
                  <span className="font-semibold">B-201 • Dimas Wijaya</span>
                  <span className="font-bold text-kt-success">Lunas</span>
                </div>
              </div>
            </div>
          </article>

          {/* Kartu 2: Jingga Muda */}
          <article className="flex flex-col justify-between overflow-hidden rounded-card-lg bg-kt-accent-light p-7 text-orange-950 shadow-soft dark:bg-[#3A2417] dark:text-orange-50 sm:p-8">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3.5 py-1 text-xs font-bold text-orange-900 dark:bg-orange-950/70 dark:text-orange-200">
                <MessageCircle className="h-3.5 w-3.5" />
                Link Penghuni & WhatsApp
              </span>
              <h3 className="mt-4 font-heading text-2xl font-extrabold">
                Bayar Tanpa Login & Tagih 1 Klik via wa.me
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm font-medium opacity-90">
                <li className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-kt-accent" />
                  Token unik minimal 32 karakter acak yang bisa dicabut kapan saja.
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-kt-accent" />
                  Penghuni melihat rincian tagihan, rekening transfer, dan unggah bukti bayar langsung.
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-kt-accent" />
                  Tombol Tagih WhatsApp tanpa API berbayar dengan template pesan otomatis.
                </li>
              </ul>
            </div>

            {/* Potongan Tampilan Layar */}
            <div className="mt-7 rounded-3xl border border-white/60 bg-kt-surface p-4 text-kt-text-primary shadow-soft dark:border-orange-900/50">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-semibold text-kt-text-secondary">
                    Tautan Unik Penghuni
                  </p>
                  <p className="font-mono text-xs font-bold text-kt-primary">
                    /t/7f8a92c4e1...90b3
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-kt-accent px-3 py-1.5 text-xs font-bold text-white">
                  <MessageCircle className="h-3.5 w-3.5" />
                  Tagih WA
                </span>
              </div>
              <div className="mt-3 rounded-xl bg-background p-3 text-xs text-kt-text-secondary">
                “Halo Nadia, tagihan kamar A-102 sebesar Rp1.500.000 jatuh tempo 25 Des...”
              </div>
            </div>
          </article>

          {/* Kartu 3: Teal Tua */}
          <article className="flex flex-col justify-between overflow-hidden rounded-card-lg bg-kt-primary p-7 text-white shadow-soft dark:bg-kt-primary-dark sm:p-8">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1 text-xs font-bold text-kt-primary-light">
                <Wrench className="h-3.5 w-3.5" />
                Tiket Komplain Berfoto
              </span>
              <h3 className="mt-4 font-heading text-2xl font-extrabold">
                Penanganan Kerusakan Terpantau per Kamar
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm font-medium text-white/90">
                <li className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-kt-accent" />
                  Penghuni melapor kerusakan disertai foto langsung dari link unik mereka.
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-kt-accent" />
                  Alur status transparan: Dilaporkan, Dikerjakan, hingga Selesai.
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-kt-accent" />
                  Semua riwayat perbaikan tersimpan rapi per nomor kamar.
                </li>
              </ul>
            </div>

            {/* Potongan Tampilan Layar */}
            <div className="mt-7 rounded-3xl bg-white/10 p-4 backdrop-blur">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold">Kamar B-202 • AC & Pendingin</span>
                <span className="rounded-full bg-kt-accent px-2.5 py-0.5 text-[11px] font-bold text-white">
                  Dikerjakan
                </span>
              </div>
              <p className="mt-2 text-xs text-white/80">
                “AC kurang dingin, teknisi dijadwalkan cuci unit besok pukul 10.00 WIB.”
              </p>
              <div className="mt-3 flex items-center gap-2 text-[11px] text-kt-primary-light">
                <FileCheck2 className="h-3.5 w-3.5" />
                2 foto lampiran tersimpan di Supabase Storage
              </div>
            </div>
          </article>

          {/* Kartu 4: Permukaan Kartu Hangat */}
          <article className="flex flex-col justify-between overflow-hidden rounded-card-lg border border-border/80 bg-kt-surface p-7 text-kt-text-primary shadow-soft sm:p-8">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-kt-primary-light px-3.5 py-1 text-xs font-bold text-kt-primary-dark dark:text-emerald-200">
                <ClipboardCheck className="h-3.5 w-3.5" />
                Serah Terima & Keamanan
              </span>
              <h3 className="mt-4 font-heading text-2xl font-extrabold">
                Checklist Kondisi Kamar & Hitung Deposit
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm font-medium text-kt-text-secondary">
                <li className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-kt-success" />
                  Checklist kondisi kamar masuk & keluar lengkap dengan foto tiap area.
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-kt-success" />
                  Persetujuan penghuni terekam jelas sebagai dasar potongan deposit.
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-kt-success" />
                  Hak akses per peran (Pemilik vs Staf), NIK disensor, dan audit log perubahan pembayaran.
                </li>
              </ul>
            </div>

            {/* Potongan Tampilan Layar */}
            <div className="mt-7 rounded-3xl border border-border/70 bg-background p-4">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-kt-text-primary">
                  Ringkasan Deposit Check-Out
                </span>
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                  Disetujui Penghuni
                </span>
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
                <div className="rounded-xl bg-kt-surface p-2">
                  <p className="text-[10px] text-kt-text-secondary">Deposit</p>
                  <p className="font-bold">Rp500rb</p>
                </div>
                <div className="rounded-xl bg-kt-surface p-2">
                  <p className="text-[10px] text-kt-text-secondary">Potongan</p>
                  <p className="font-bold text-kt-danger">-Rp100rb</p>
                </div>
                <div className="rounded-xl bg-kt-surface p-2">
                  <p className="text-[10px] text-kt-text-secondary">Dikembalikan</p>
                  <p className="font-bold text-kt-success">Rp400rb</p>
                </div>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
