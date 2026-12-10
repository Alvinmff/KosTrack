import { BedDouble, Send, ShieldCheck } from "lucide-react";
import { SectionHeader } from "@/components/section-header";

const STEPS = [
  {
    number: "01",
    icon: BedDouble,
    title: "Daftarkan Kamar & Kontrak Masuk",
    description:
      "Masukkan daftar kamar, harga sewa, identitas penghuni, serta checklist serah terima awal beserta foto kondisi kamar.",
  },
  {
    number: "02",
    icon: Send,
    title: "Kirim Link Tagihan Lewat WhatsApp",
    description:
      "Sistem menyiapkan tagihan bulanan sesuai tanggal masuk. Klik Tagih WA untuk mengirim pesan lengkap beserta link unik penghuni.",
  },
  {
    number: "03",
    icon: ShieldCheck,
    title: "Verifikasi Bukti & Pantau Komplain",
    description:
      "Penghuni mengunggah bukti transfer atau melapor kerusakan tanpa login. Anda memverifikasi dari dashboard dengan jejak audit lengkap.",
  },
];

/**
 * Seksi alur kerja 3 langkah sederhana.
 */
export function HowItWorksSection() {
  return (
    <section
      id="cara-kerja"
      className="relative overflow-hidden bg-kt-surface/70 py-16 dark:bg-kt-surface/40 sm:py-24"
    >
      <div className="container">
        <SectionHeader
          eyebrow="Cara Kerja 3 Langkah"
          title={
            <>
              Siap Dipakai dalam{" "}
              <span className="font-normal text-kt-primary">Hitungan Menit</span>
            </>
          }
          description="Alur yang langsung selaras dengan kebiasaan pengelola kos menggunakan WhatsApp setiap hari."
        />

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.number}
                className="relative rounded-card-lg border border-border/70 bg-background p-7 shadow-soft"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-kt-primary text-white dark:text-kt-primary-dark">
                    <Icon className="h-6 w-6" />
                  </span>
                  <span className="font-serif text-3xl font-semibold text-kt-accent/80">
                    {step.number}
                  </span>
                </div>
                <h3 className="mt-6 font-heading text-xl font-bold text-kt-text-primary">
                  {step.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-kt-text-secondary">
                  {step.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
