import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { KosTrackLogo } from "@/components/kostrack-logo";
import { Button } from "@/components/ui/button";

/**
 * Footer landing page dengan CTA penutup yang hangat.
 */
export function LandingFooter() {
  return (
    <footer className="border-t border-border/70 bg-kt-surface/80 pb-10 pt-14">
      <div className="container">
        {/* Banner CTA Penutup */}
        <div className="mb-12 flex flex-col items-start justify-between gap-6 rounded-card-lg bg-kt-primary p-8 text-white shadow-soft-lg dark:bg-kt-primary-dark sm:flex-row sm:items-center sm:p-10">
          <div className="max-w-xl space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-kt-primary-light">
              Mulai Rapikan Kos Anda
            </p>
            <h2 className="font-heading text-2xl font-extrabold sm:text-3xl">
              Siap mengelola tagihan dan kamar kos tanpa ribet?
            </h2>
            <p className="text-sm text-white/85">
              Masuk ke dashboard pemilik untuk melihat simulasi data kamar,
              tagihan bulan ini, dan link penghuni siap kirim.
            </p>
          </div>
          <Link href="/login" className="shrink-0">
            <Button variant="accent" size="lg" className="gap-2">
              Buka Dashboard Pemilik
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        {/* Baris Bawah Footer */}
        <div className="flex flex-col items-start justify-between gap-6 border-t border-border/60 pt-8 sm:flex-row sm:items-center">
          <div className="space-y-1.5">
            <KosTrackLogo />
            <p className="text-xs text-kt-text-secondary">
              Sistem manajemen kos modern untuk pemilik kos skala kecil-menengah di Indonesia.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs font-semibold text-kt-text-secondary">
            <a href="#masalah" className="hover:text-kt-primary">
              Masalah
            </a>
            <a href="#fitur" className="hover:text-kt-primary">
              Fitur
            </a>
            <a href="#cara-kerja" className="hover:text-kt-primary">
              Cara Kerja
            </a>
            <a href="#faq" className="hover:text-kt-primary">
              FAQ
            </a>
            <Link href="/login" className="text-kt-primary hover:underline">
              Masuk Pemilik
            </Link>
          </div>
        </div>

        <p className="mt-6 text-xs text-kt-text-secondary/80">
          © {new Date().getFullYear()} KosTrack. Dibangun dengan Next.js, Tailwind CSS, Prisma, dan Supabase.
        </p>
      </div>
    </footer>
  );
}
