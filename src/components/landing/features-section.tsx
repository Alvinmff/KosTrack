"use client";

import * as React from "react";
import {
  CalendarClock,
  Check,
  ClipboardCheck,
  FileCheck2,
  Link2,
  MessageCircle,
  Sparkles,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { useInView, useReducedMotion } from "motion/react";
import { SectionHeader } from "@/components/section-header";

interface Feature {
  id: string;
  icon: LucideIcon;
  label: string;
  title: string;
  description: string;
  points: string[];
  preview: "billing" | "tenant" | "ticket" | "handover";
  tone: string;
}

const FEATURES: Feature[] = [
  {
    id: "billing",
    icon: CalendarClock,
    label: "Tagihan & Hari Ini",
    title: "Tagihan tersusun, prioritas terlihat.",
    description:
      "Lihat yang jatuh tempo, kontrak yang mendekati akhir, dan kamar kosong dari satu ringkasan harian.",
    points: [
      "Jatuh tempo mengikuti tanggal masuk.",
      "Status pembayaran mudah dipantau.",
      "Ringkasan tindakan tanpa buka banyak catatan.",
    ],
    preview: "billing",
    tone: "feature-card--mint",
  },
  {
    id: "tenant",
    icon: Link2,
    label: "Link Penghuni & WhatsApp",
    title: "Bayar lewat tautan, tanpa akun.",
    description:
      "Penghuni membuka tagihan, melihat instruksi transfer, dan mengunggah bukti dari ponsel.",
    points: [
      "Tautan penghuni unik dan dapat dicabut.",
      "Pesan WhatsApp terisi otomatis.",
      "Tidak perlu memasang aplikasi.",
    ],
    preview: "tenant",
    tone: "feature-card--peach",
  },
  {
    id: "tickets",
    icon: Wrench,
    label: "Komplain Berfoto",
    title: "Perbaikan punya jejak yang jelas.",
    description:
      "Simpan laporan, foto, dan progres pekerjaan per kamar agar tindak lanjut tidak tenggelam di chat.",
    points: [
      "Laporan penghuni disertai foto.",
      "Status pekerjaan mudah diperbarui.",
      "Riwayat tertata per kamar.",
    ],
    preview: "ticket",
    tone: "feature-card--teal",
  },
  {
    id: "handover",
    icon: ClipboardCheck,
    label: "Serah Terima & Keamanan",
    title: "Kondisi kamar dan deposit tercatat.",
    description:
      "Checklist foto saat masuk dan keluar memberi kedua pihak catatan kondisi yang sama.",
    points: [
      "Checklist kondisi per area kamar.",
      "Rincian deposit mudah ditinjau.",
      "Perubahan penting masuk ke audit log.",
    ],
    preview: "handover",
    tone: "feature-card--white",
  },
];

export function FeaturesSection() {
  return (
    <section id="fitur" className="py-20 sm:py-28">
      <div className="container">
        <SectionHeader
          eyebrow="Empat fitur untuk keseharian"
          title={
            <>
              Operasional kos{" "}
              <span className="font-normal text-kt-primary">
                lebih tertata
              </span>
            </>
          }
          description="Dari tagihan bulanan hingga serah terima, semua alur penting punya tempat yang jelas."
        />

        <div className="mt-12 grid gap-6 lg:grid-cols-2 lg:gap-7">
          {FEATURES.map((feature) => (
            <FeatureCard key={feature.id} feature={feature} />
          ))}
        </div>
      </div>
    </section>
  );
}

function FeatureCard({ feature }: { feature: Feature }) {
  const cardRef = React.useRef<HTMLElement | null>(null);
  const isVisible = useInView(cardRef, { once: true, amount: 0.18 });
  const reducedMotion = useReducedMotion();
  const Icon = feature.icon;

  const handlePointerMove = (event: React.PointerEvent<HTMLElement>) => {
    if (
      event.pointerType !== "mouse" ||
      reducedMotion ||
      window.innerWidth < 768
    ) {
      return;
    }

    const bounds = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width;
    const y = (event.clientY - bounds.top) / bounds.height;
    event.currentTarget.style.setProperty(
      "--feature-tilt-x",
      `${(x - 0.5) * 5}deg`
    );
    event.currentTarget.style.setProperty(
      "--feature-tilt-y",
      `${(0.5 - y) * 5}deg`
    );
    event.currentTarget.style.setProperty("--feature-shine-x", `${x * 100}%`);
    event.currentTarget.style.setProperty("--feature-shine-y", `${y * 100}%`);
    event.currentTarget.style.setProperty("--feature-shine-opacity", "1");
  };

  const resetPointer = (event: React.PointerEvent<HTMLElement>) => {
    event.currentTarget.style.setProperty("--feature-tilt-x", "0deg");
    event.currentTarget.style.setProperty("--feature-tilt-y", "0deg");
    event.currentTarget.style.setProperty("--feature-shine-opacity", "0");
  };

  return (
    <article
      ref={cardRef}
      aria-labelledby={`feature-title-${feature.id}`}
      data-visible={isVisible}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetPointer}
      className={`feature-card ${feature.tone} flex min-h-[530px] flex-col justify-between overflow-hidden rounded-[2rem] p-6 shadow-soft-lg sm:p-8`}
    >
      <div className="feature-card-copy">
        <span className="inline-flex items-center gap-2 rounded-full bg-white/70 px-3.5 py-2 text-xs font-bold text-kt-primary-dark dark:bg-black/15 dark:text-kt-text-primary">
          <Icon className="h-4 w-4" aria-hidden="true" />
          {feature.label}
        </span>
        <h3
          id={`feature-title-${feature.id}`}
          className="mt-5 max-w-lg font-heading text-2xl font-extrabold leading-tight sm:text-3xl"
        >
          {feature.title}
        </h3>
        <p className="mt-3 max-w-lg text-sm leading-relaxed opacity-85 sm:text-base">
          {feature.description}
        </p>
        <ul className="mt-5 space-y-2.5 text-sm font-medium">
          {feature.points.map((point) => (
            <li key={point} className="flex items-start gap-2.5">
              <Check
                className="mt-0.5 h-4 w-4 shrink-0 text-kt-success dark:text-kt-accent"
                aria-hidden="true"
              />
              <span>{point}</span>
            </li>
          ))}
        </ul>
      </div>

      <FeaturePreview type={feature.preview} />
    </article>
  );
}

function FeaturePreview({ type }: { type: Feature["preview"] }) {
  return (
    <div className="feature-preview mt-8 rounded-[1.5rem] border border-white/60 bg-kt-surface p-4 text-kt-text-primary shadow-soft sm:p-5">
      {type === "billing" && (
        <>
          <div className="flex items-center justify-between border-b border-border/60 pb-3">
            <span className="flex items-center gap-2 text-sm font-bold">
              <Sparkles className="h-4 w-4 text-kt-accent" />
              Hari Ini
            </span>
            <span className="rounded-full bg-kt-accent-light px-2.5 py-1 text-[10px] font-bold text-[#70401E]">
              3 perlu tindakan
            </span>
          </div>
          <PreviewRow label="Kamar 101 • Raka" detail="Jatuh tempo hari ini" />
          <PreviewRow label="Kamar 204 • Fajar" detail="Kontrak tersisa 6 hari" />
        </>
      )}

      {type === "tenant" && (
        <>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] font-semibold text-kt-text-secondary">
                Tagihan Kamar 302
              </p>
              <p className="mt-1 font-heading text-xl font-extrabold">
                Rp1.500.000
              </p>
            </div>
            <span className="rounded-full bg-kt-primary px-3 py-1.5 text-[11px] font-bold text-white">
              <MessageCircle className="mr-1 inline h-3.5 w-3.5" />
              Kirim WA
            </span>
          </div>
          <div className="mt-4 flex items-center justify-between rounded-xl bg-background px-3 py-2.5 text-xs">
            <span className="font-mono font-bold text-kt-primary">
              kostrack.app/t/•••••8b2f
            </span>
            <span className="font-semibold text-kt-success">Tanpa login</span>
          </div>
        </>
      )}

      {type === "ticket" && (
        <>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] font-semibold text-kt-text-secondary">
                Laporan • Kamar B-202
              </p>
              <p className="mt-1 text-sm font-bold">AC kurang dingin</p>
            </div>
            <span className="rounded-full bg-kt-accent-light px-3 py-1 text-[11px] font-bold text-[#70401E]">
              Dikerjakan
            </span>
          </div>
          <div className="mt-4 flex items-center gap-2 rounded-xl bg-background px-3 py-2.5 text-xs text-kt-text-secondary">
            <FileCheck2 className="h-4 w-4 text-kt-primary" />
            2 foto • Teknisi dijadwalkan besok
          </div>
        </>
      )}

      {type === "handover" && (
        <>
          <div className="flex items-center justify-between border-b border-border/60 pb-3">
            <span className="text-sm font-bold">Ringkasan Deposit</span>
            <span className="rounded-full bg-kt-primary-light px-2.5 py-1 text-[10px] font-bold text-kt-primary-dark">
              Disetujui
            </span>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2 text-center">
            <PreviewAmount label="Deposit" value="Rp500rb" />
            <PreviewAmount label="Potongan" value="Rp100rb" />
            <PreviewAmount label="Kembali" value="Rp400rb" />
          </div>
        </>
      )}
    </div>
  );
}

function PreviewRow({ label, detail }: { label: string; detail: string }) {
  return (
    <div className="mt-2 flex items-center justify-between gap-3 rounded-xl bg-background px-3 py-2.5">
      <span className="min-w-0">
        <span className="block truncate text-xs font-bold">{label}</span>
        <span className="mt-0.5 block text-[10px] text-kt-text-secondary">
          {detail}
        </span>
      </span>
      <CalendarClock className="h-4 w-4 shrink-0 text-kt-accent" />
    </div>
  );
}

function PreviewAmount({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-background p-2">
      <p className="text-[10px] text-kt-text-secondary">{label}</p>
      <p className="mt-1 text-xs font-bold">{value}</p>
    </div>
  );
}
