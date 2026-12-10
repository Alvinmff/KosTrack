"use client";

import * as React from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowRight, Lock, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

/**
 * Form login pemilik dan pengelola kos menggunakan Auth.js Credentials.
 */
export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const result = await signIn("credentials", {
        email: email.trim(),
        password,
        redirect: false,
      });

      if (result?.error) {
        setError("Email atau kata sandi salah, atau akun tidak aktif.");
        setLoading(false);
        return;
      }

      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Terjadi kesalahan saat masuk. Silakan coba lagi.");
      setLoading(false);
    }
  }

  function fillDemoAccount(demoEmail: string, demoPass: string) {
    setEmail(demoEmail);
    setPassword(demoPass);
    setError(null);
  }

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 p-3.5 text-xs font-medium text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-kt-danger" />
            <span>{error}</span>
          </div>
        )}

        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-kt-text-secondary" />
            <Input
              id="email"
              type="email"
              required
              autoComplete="email"
              placeholder="pemilik@kostrack.id"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="password">Kata Sandi</Label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-kt-text-secondary" />
            <Input
              id="password"
              type="password"
              required
              autoComplete="current-password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        <Button type="submit" disabled={loading} className="w-full gap-2">
          {loading ? "Memverifikasi..." : "Masuk ke Dashboard"}
          <ArrowRight className="h-4 w-4" />
        </Button>
      </form>

      {/* Bantuan Akun Demo dari Seed */}
      <div className="rounded-2xl border border-border/80 bg-background p-4 text-xs">
        <p className="font-bold text-kt-text-primary">
          Akun Demo (Sesuai Seed Database):
        </p>
        <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
          <button
            type="button"
            onClick={() =>
              fillDemoAccount("pemilik@kostrack.id", "OwnerKosTrack123!")
            }
            className="rounded-xl border border-border bg-kt-surface p-2.5 text-left transition-colors hover:border-kt-primary"
          >
            <span className="block font-bold text-kt-primary">
              Pemilik (Owner)
            </span>
            <span className="block text-[11px] text-kt-text-secondary">
              pemilik@kostrack.id
            </span>
          </button>
          <button
            type="button"
            onClick={() =>
              fillDemoAccount("pengelola@kostrack.id", "StaffKosTrack123!")
            }
            className="rounded-xl border border-border bg-kt-surface p-2.5 text-left transition-colors hover:border-kt-primary"
          >
            <span className="block font-bold text-kt-accent">
              Pengelola (Staff)
            </span>
            <span className="block text-[11px] text-kt-text-secondary">
              pengelola@kostrack.id
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
