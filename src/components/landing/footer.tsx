import Link from "next/link";
import { KosTrackLogo } from "@/components/kostrack-logo";

/**
 * Footer landing page dengan navigasi dan identitas KosTrack.
 */
export function LandingFooter() {
  return (
    <footer className="border-t border-border/70 bg-kt-surface/80 pb-10 pt-12">
      <div className="container">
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
            <a href="#denah" className="hover:text-kt-primary">
              Denah
            </a>
            <a href="#sehari-di-kos" className="hover:text-kt-primary">
              Sehari di kos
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
