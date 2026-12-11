"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  BellRing,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  DoorOpen,
  MessageCircle,
  ShieldCheck,
  Upload,
  Wrench,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type HeroTabId = "today" | "tenant-link" | "whatsapp" | "handover";

interface HeroTab {
  id: HeroTabId;
  label: string;
  caption: string;
}

const HERO_TABS: HeroTab[] = [
  {
    id: "today",
    label: "Halaman Hari Ini",
    caption: "Ringkasan tagihan jatuh tempo, kontrak habis, komplain, dan kamar kosong.",
  },
  {
    id: "tenant-link",
    label: "Link Tanpa Login",
    caption: "Penghuni cukup buka tautan unik untuk cek nominal & unggah bukti bayar.",
  },
  {
    id: "whatsapp",
    label: "Tagih WhatsApp",
    caption: "Pesan tagihan terisi otomatis dengan nama, kamar, jatuh tempo, dan link.",
  },
  {
    id: "handover",
    label: "Serah Terima Digital",
    caption: "Checklist kondisi kamar berfoto & hitung otomatis potongan deposit.",
  },
];

/**
 * Seksi Hero utama dengan kontras tipografi, mockup HP halaman "Hari ini", dan tab pil.
 */
export function HeroSection() {
  const [activeTab, setActiveTab] = React.useState<HeroTabId>("today");

  const currentTab = HERO_TABS.find((t) => t.id === activeTab) ?? HERO_TABS[0];

  return (
    <section className="relative overflow-hidden pb-16 pt-10 sm:pb-24 sm:pt-16">
      {/* Bentuk bulat blur dekoratif di latar */}
      <div
        aria-hidden="true"
        className="bg-blob-teal pointer-events-none absolute -left-24 -top-24 h-[420px] w-[420px] rounded-full blur-2xl"
      />
      <div
        aria-hidden="true"
        className="bg-blob-peach pointer-events-none absolute -right-20 top-20 h-[460px] w-[460px] rounded-full blur-2xl"
      />

      <div className="container relative">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Kolom Kiri: Headline & CTA */}
          <div className="space-y-7 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-kt-surface/90 px-4 py-1.5 shadow-sm">
              <span className="h-2 w-2 rounded-full bg-kt-accent" />
              <span className="text-xs font-semibold text-kt-text-secondary">
                Dibuat khusus untuk pemilik kos 5–60 kamar di Indonesia
              </span>
            </div>

            <h1 className="font-heading text-4xl leading-[1.12] tracking-tight text-kt-text-primary sm:text-5xl lg:text-[3.5rem]">
              <span className="font-extrabold">Kelola Kos</span>{" "}
              <span className="font-light text-kt-primary">Lebih Tenang,</span>
              <br className="hidden sm:block" />{" "}
              <span className="font-extrabold">Penghuni Bayar</span>{" "}
              <span className="font-serif font-medium italic text-kt-accent">
                Tepat Waktu
              </span>
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-kt-text-secondary sm:text-lg">
              Catat kamar, kontrak, tagihan bulanan, komplain berfoto, hingga
              serah terima kamar dalam satu tempat. Penghuni{" "}
              <strong className="font-semibold text-kt-text-primary">
                tidak perlu membuat akun
              </strong>
              —cukup buka link unik dari WhatsApp.
            </p>

            <div className="flex flex-wrap items-center gap-3.5">
              <Link href="/login">
                <Button size="lg" className="gap-2">
                  Mulai Kelola Kos
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <a href="#fitur">
                <Button variant="outline" size="lg">
                  Lihat Semua Fitur
                </Button>
              </a>
              <Link href="/tur-virtual">
                <Button variant="ghost" size="lg">
                  Tur Virtual 3D
                </Button>
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-1 text-xs font-medium text-kt-text-secondary">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-kt-success" />
                Tanpa instal aplikasi bagi penghuni
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MessageCircle className="h-4 w-4 text-kt-primary" />
                Tagih langsung lewat wa.me
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-kt-accent" />
                Link terenkripsi & audit log
              </span>
            </div>
          </div>

          {/* Kolom Kanan: Mockup HP memperlihatkan halaman "Hari ini" */}
          <div className="relative flex justify-center lg:col-span-5">
            {/* Kartu mengambang kecil (kiri atas HP) */}
            <div className="absolute -left-2 top-8 z-20 hidden rounded-2xl border border-border/70 bg-kt-surface/95 p-3 shadow-soft backdrop-blur sm:block">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-kt-accent-light text-kt-accent">
                  <BellRing className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-[11px] font-semibold text-kt-text-secondary">
                    Menunggu Verifikasi
                  </p>
                  <p className="text-xs font-bold text-kt-text-primary">
                    2 Bukti Transfer Baru
                  </p>
                </div>
              </div>
            </div>

            {/* Bingkai Ponsel */}
            <div className="relative w-full max-w-[340px] rounded-[2.5rem] border-[6px] border-kt-primary-dark bg-kt-cream p-3.5 shadow-soft-lg dark:border-slate-700">
              {/* Notch */}
              <div className="mx-auto mb-3 h-5 w-28 rounded-full bg-kt-primary-dark/90 dark:bg-slate-800" />

              {/* Layar Ponsel */}
              <div className="min-h-[430px] rounded-[1.75rem] bg-kt-surface p-4 shadow-inner">
                {activeTab === "today" && <PhoneTodayPreview />}
                {activeTab === "tenant-link" && <PhoneTenantLinkPreview />}
                {activeTab === "whatsapp" && <PhoneWhatsAppPreview />}
                {activeTab === "handover" && <PhoneHandoverPreview />}
              </div>
            </div>
          </div>
        </div>

        {/* Pilihan Tab Berbentuk Pil di Bagian Bawah Hero */}
        <div className="mt-12 flex flex-col items-center gap-3">
          <div
            role="tablist"
            aria-label="Pratinjau fitur utama KosTrack"
            className="inline-flex flex-wrap justify-center gap-2 rounded-full border border-border/80 bg-kt-surface/90 p-2 shadow-soft backdrop-blur"
          >
            {HERO_TABS.map((tab) => {
              const isActive = tab.id === activeTab;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "rounded-full px-4 py-2 text-xs font-semibold transition-all sm:px-5 sm:text-sm",
                    isActive
                      ? "bg-kt-primary text-white shadow-sm dark:text-kt-primary-dark"
                      : "text-kt-text-secondary hover:bg-muted hover:text-kt-text-primary"
                  )}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
          <p className="text-center text-xs font-medium text-kt-text-secondary sm:text-sm">
            {currentTab.caption}
          </p>
        </div>
      </div>
    </section>
  );
}

function PhoneTodayPreview() {
  return (
    <div className="space-y-3.5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[11px] font-medium text-kt-text-secondary">
            Jumat, 11 Des
          </p>
          <h3 className="font-serif text-xl font-semibold text-kt-text-primary">
            Hari Ini
          </h3>
        </div>
        <Badge variant="default">Kos Harmoni</Badge>
      </div>

      {/* Ringkasan 2x2 */}
      <div className="grid grid-cols-2 gap-2.5">
        <div className="rounded-2xl bg-kt-accent-light/70 p-3">
          <p className="text-[11px] font-medium text-orange-900 dark:text-orange-200">
            Jatuh Tempo
          </p>
          <p className="mt-0.5 font-heading text-lg font-extrabold text-kt-text-primary">
            3 Tagihan
          </p>
        </div>
        <div className="rounded-2xl bg-kt-primary-light/70 p-3">
          <p className="text-[11px] font-medium text-kt-primary-dark dark:text-emerald-200">
            Kamar Kosong
          </p>
          <p className="mt-0.5 font-heading text-lg font-extrabold text-kt-text-primary">
            2 Kamar
          </p>
        </div>
      </div>

      {/* Daftar Prioritas Hari Ini */}
      <div className="space-y-2 pt-1">
        <p className="text-[11px] font-bold uppercase tracking-wider text-kt-text-secondary">
          Perlu Tindakan
        </p>

        <div className="flex items-center justify-between rounded-2xl border border-border/70 bg-background p-2.5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
              <CalendarClock className="h-4 w-4" />
            </span>
            <div>
              <p className="text-xs font-bold text-kt-text-primary">
                A-101 • Raka P.
              </p>
              <p className="text-[11px] text-kt-text-secondary">
                Rp1.500.000 • Jatuh tempo
              </p>
            </div>
          </div>
          <span className="rounded-full bg-kt-primary px-2.5 py-1 text-[10px] font-semibold text-white dark:text-kt-primary-dark">
            Tagih WA
          </span>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-border/70 bg-background p-2.5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-rose-100 text-rose-700">
              <Wrench className="h-4 w-4" />
            </span>
            <div>
              <p className="text-xs font-bold text-kt-text-primary">
                Komplain • A-101
              </p>
              <p className="text-[11px] text-kt-text-secondary">
                Keran wastafel menetes
              </p>
            </div>
          </div>
          <Badge variant="warning" className="px-2 py-0.5 text-[10px]">
            Baru
          </Badge>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-border/70 bg-background p-2.5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-kt-primary-light text-kt-primary">
              <DoorOpen className="h-4 w-4" />
            </span>
            <div>
              <p className="text-xs font-bold text-kt-text-primary">
                Kontrak Hampir Habis
              </p>
              <p className="text-[11px] text-kt-text-secondary">
                A-102 • Nadia K. (14 hari)
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function PhoneTenantLinkPreview() {
  return (
    <div className="space-y-3.5">
      <div className="rounded-2xl bg-kt-primary p-4 text-white dark:text-kt-primary-dark">
        <p className="text-[11px] opacity-85">Kamar A-101 • Raka Pratama</p>
        <p className="mt-1 font-heading text-xl font-extrabold">Rp1.500.000</p>
        <p className="mt-0.5 text-[11px] opacity-85">
          Jatuh tempo 10 Des 2026
        </p>
      </div>
      <div className="rounded-2xl border border-border/70 bg-background p-3">
        <p className="text-[11px] font-semibold text-kt-text-secondary">
          Instruksi Transfer
        </p>
        <p className="mt-1 text-xs font-bold text-kt-text-primary">
          BCA • 8610459201
        </p>
        <p className="text-[11px] text-kt-text-secondary">a.n. Budi Santoso</p>
      </div>
      <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-kt-primary/35 bg-kt-primary-light/25 p-5 text-center">
        <Upload className="h-6 w-6 text-kt-primary" />
        <p className="mt-2 text-xs font-bold text-kt-text-primary">
          Unggah Bukti Transfer
        </p>
        <p className="mt-0.5 text-[11px] text-kt-text-secondary">
          JPG / PNG maks 5 MB, tanpa perlu login
        </p>
      </div>
    </div>
  );
}

function PhoneWhatsAppPreview() {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 border-b border-border/70 pb-2.5">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500 text-white">
          <MessageCircle className="h-4 w-4" />
        </span>
        <div>
          <p className="text-xs font-bold text-kt-text-primary">
            Pratinjau Pesan WhatsApp
          </p>
          <p className="text-[11px] text-kt-text-secondary">
            Terisi otomatis lewat tautan wa.me
          </p>
        </div>
      </div>
      <div className="rounded-2xl bg-emerald-50 p-3.5 text-xs leading-relaxed text-emerald-950 dark:bg-emerald-950/50 dark:text-emerald-100">
        Halo <strong>Raka Pratama</strong>, ini pengingat tagihan sewa kamar{" "}
        <strong>A-101</strong> periode Desember 2026 sebesar{" "}
        <strong>Rp1.500.000</strong> (jatuh tempo 10 Des 2026).
        <br />
        <br />
        Cek detail & unggah bukti bayar di sini:
        <span className="mt-1 block break-all font-semibold text-kt-primary underline">
          kostrack.app/t/9f3c...a81b
        </span>
      </div>
      <div className="rounded-full bg-kt-primary py-2.5 text-center text-xs font-semibold text-white dark:text-kt-primary-dark">
        Kirim via WhatsApp
      </div>
    </div>
  );
}

function PhoneHandoverPreview() {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[11px] text-kt-text-secondary">Check-Out • A-102</p>
          <h3 className="font-heading text-base font-bold text-kt-text-primary">
            Serah Terima Digital
          </h3>
        </div>
        <ClipboardCheck className="h-5 w-5 text-kt-primary" />
      </div>
      <div className="space-y-2 text-xs">
        <div className="flex items-center justify-between rounded-xl bg-background p-2.5">
          <span className="font-medium text-kt-text-primary">Dinding & Cat</span>
          <Badge variant="success">Baik</Badge>
        </div>
        <div className="flex items-center justify-between rounded-xl bg-background p-2.5">
          <span className="font-medium text-kt-text-primary">Remote AC Hilang</span>
          <Badge variant="danger">-Rp150.000</Badge>
        </div>
      </div>
      <div className="rounded-2xl bg-kt-primary-light/60 p-3 text-xs">
        <div className="flex justify-between text-kt-text-secondary">
          <span>Deposit Awal</span>
          <span>Rp500.000</span>
        </div>
        <div className="mt-1 flex justify-between font-bold text-kt-text-primary">
          <span>Pengembalian Deposit</span>
          <span className="text-kt-primary">Rp350.000</span>
        </div>
      </div>
    </div>
  );
}
