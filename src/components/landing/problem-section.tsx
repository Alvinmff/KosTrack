import { BookOpenCheck, Camera, MessageSquareWarning } from "lucide-react";
import { SectionHeader } from "@/components/section-header";

const PROBLEMS = [
  {
    icon: BookOpenCheck,
    tag: "Catatan Tercecer",
    title: "Tanggal masuk tiap penghuni berbeda-beda",
    before: "Harus bolak-balik catatan buku atau spreadsheet tiap awal bulan untuk cek siapa yang jatuh tempo.",
    after: "KosTrack otomatis membuat tagihan sesuai tanggal masuk masing-masing penghuni dan menampilkan daftarnya di halaman Hari Ini.",
    accentBg: "bg-kt-primary-light/70 text-kt-primary-dark dark:text-emerald-200",
  },
  {
    icon: MessageSquareWarning,
    tag: "Penagihan Canggung",
    title: "Mengetik pesan tagihan satu per satu lewat chat",
    before: "Harus menyalin nominal, tanggal jatuh tempo, dan nomor rekening berulang kali, lalu bingung saat bukti transfer tenggelam di chat.",
    after: "Klik tombol Tagih via WhatsApp dengan pesan terisi otomatis beserta link unik agar penghuni langsung mengunggah bukti transfer.",
    accentBg: "bg-kt-accent-light/80 text-orange-900 dark:text-orange-200",
  },
  {
    icon: Camera,
    tag: "Sengketa Kondisi Kamar",
    title: "Komplain tidak tercatat dan potongan deposit memicu debat",
    before: "Sulit membuktikan kondisi awal kamar saat penghuni keluar atau menelusuri kerusakan yang pernah diperbaiki sebelumnya.",
    after: "Serah terima kamar digital menyimpan foto kondisi masuk & keluar lengkap dengan persetujuan penghuni dan rincian deposit.",
    accentBg: "bg-emerald-100/80 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200",
  },
];

/**
 * Seksi masalah nyata pengelola kos dan bagaimana KosTrack menyelesaikannya.
 */
export function ProblemSection() {
  return (
    <section id="masalah" className="py-16 sm:py-24">
      <div className="container">
        <SectionHeader
          eyebrow="Masalah yang Diselesaikan"
          title={
            <>
              Tinggalkan Rekap Manual,{" "}
              <span className="font-normal text-kt-primary">
                Fokus ke Layanan Kos
              </span>
            </>
          }
          description="Dirancang dari kendala harian pemilik kos kecil-menengah agar administrasi berjalan rapi tanpa terasa rumit."
        />

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {PROBLEMS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.tag}
                className="flex flex-col justify-between rounded-card-lg border border-border/70 bg-kt-surface p-7 shadow-soft transition-transform duration-200 hover:-translate-y-1"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span
                      className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl ${item.accentBg}`}
                    >
                      <Icon className="h-6 w-6" />
                    </span>
                    <span className="rounded-full bg-muted px-3 py-1 text-xs font-semibold text-kt-text-secondary">
                      {item.tag}
                    </span>
                  </div>

                  <h3 className="mt-5 font-heading text-xl font-bold text-kt-text-primary">
                    {item.title}
                  </h3>

                  <div className="mt-4 space-y-3 text-sm leading-relaxed">
                    <div className="rounded-2xl bg-rose-50/70 p-3.5 text-rose-950/90 dark:bg-rose-950/30 dark:text-rose-200">
                      <span className="block text-[11px] font-bold uppercase tracking-wider text-kt-danger">
                        Sebelumnya
                      </span>
                      <p className="mt-1">{item.before}</p>
                    </div>
                    <div className="rounded-2xl bg-kt-primary-light/45 p-3.5 text-kt-text-primary">
                      <span className="block text-[11px] font-bold uppercase tracking-wider text-kt-primary">
                        Dengan KosTrack
                      </span>
                      <p className="mt-1">{item.after}</p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
