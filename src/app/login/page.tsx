import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { auth } from "@/auth";
import { LoginForm } from "@/components/auth/login-form";
import { KosTrackLogo } from "@/components/kostrack-logo";
import { ThemeToggle } from "@/components/theme-toggle";

export default async function LoginPage() {
  const session = await auth();
  if (session?.user?.id) {
    redirect("/dashboard");
  }

  return (
    <div className="relative flex min-h-screen flex-col justify-center overflow-hidden bg-background px-4 py-12">
      <div
        aria-hidden="true"
        className="bg-blob-teal pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full blur-2xl"
      />
      <div
        aria-hidden="true"
        className="bg-blob-peach pointer-events-none absolute -bottom-24 -right-24 h-96 w-96 rounded-full blur-2xl"
      />

      <div className="relative mx-auto w-full max-w-md">
        <div className="mb-6 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-kt-text-secondary hover:text-kt-primary"
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali ke Beranda
          </Link>
          <ThemeToggle />
        </div>

        <div className="rounded-card-lg border border-border/80 bg-kt-surface p-7 shadow-soft-lg sm:p-9">
          <div className="mb-6 space-y-2">
            <KosTrackLogo />
            <h1 className="pt-2 font-heading text-2xl font-extrabold text-kt-text-primary">
              Masuk Pengelola Kos
            </h1>
            <p className="text-sm text-kt-text-secondary">
              Kelola kamar, kontrak penghuni, tagihan, dan komplain dari satu
              dashboard.
            </p>
          </div>

          <LoginForm />
        </div>
      </div>
    </div>
  );
}
