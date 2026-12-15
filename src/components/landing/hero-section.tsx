"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  BellRing,
  Check,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  DoorOpen,
  MessageCircle,
  Upload,
  Wrench,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { KosIllustration } from "@/components/landing/kos-illustration";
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
  const heroRef = React.useRef<HTMLElement>(null);
  const sceneRef = React.useRef<HTMLDivElement>(null);

  const currentTab = HERO_TABS.find((t) => t.id === activeTab) ?? HERO_TABS[0];

  React.useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        hero.dataset.visible = String(entry.isIntersecting);
      },
      { threshold: 0.01 }
    );

    observer.observe(hero);
    return () => observer.disconnect();
  }, []);

  const handlePointerMove = (event: React.PointerEvent<HTMLElement>) => {
    if (
      event.pointerType !== "mouse" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const bounds = event.currentTarget.getBoundingClientRect();
    const pointerX = event.clientX - bounds.left;
    const pointerY = event.clientY - bounds.top;
    event.currentTarget.style.setProperty("--hero-spot-x", `${pointerX}px`);
    event.currentTarget.style.setProperty("--hero-spot-y", `${pointerY}px`);

    sceneRef.current
      ?.querySelectorAll<HTMLElement>("[data-parallax-speed]")
      .forEach((card) => {
        const speed = Number(card.dataset.parallaxSpeed);
        const offsetX = (pointerX / bounds.width - 0.5) * speed * 28;
        const offsetY = (pointerY / bounds.height - 0.5) * speed * 22;
        card.style.setProperty("--parallax-x", `${offsetX}px`);
        card.style.setProperty("--parallax-y", `${offsetY}px`);
      });
  };

  const resetPointerEffects = (event: React.PointerEvent<HTMLElement>) => {
    event.currentTarget.style.removeProperty("--hero-spot-x");
    event.currentTarget.style.removeProperty("--hero-spot-y");
    sceneRef.current
      ?.querySelectorAll<HTMLElement>("[data-parallax-speed]")
      .forEach((card) => {
        card.style.removeProperty("--parallax-x");
        card.style.removeProperty("--parallax-y");
      });
  };

  const selectTabByKeyboard = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    currentIndex: number
  ) => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    const direction = event.key === "ArrowRight" ? 1 : -1;
    const nextIndex =
      (currentIndex + direction + HERO_TABS.length) % HERO_TABS.length;
    const nextTab = HERO_TABS[nextIndex];
    setActiveTab(nextTab.id);
    document.getElementById(`hero-tab-${nextTab.id}`)?.focus();
  };

  return (
    <section
      ref={heroRef}
      className="hero-section hero-spotlight hero-grain relative overflow-hidden pb-12 pt-10 sm:pb-16 sm:pt-16"
      onPointerMove={handlePointerMove}
      onPointerLeave={resetPointerEffects}
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="hero-aurora hero-aurora-teal bg-blob-teal absolute -left-36 -top-32 h-[440px] w-[440px] rounded-full blur-3xl" />
        <div className="hero-aurora hero-aurora-peach bg-blob-peach absolute -right-36 top-12 h-[480px] w-[480px] rounded-full blur-3xl" />
        <div className="hero-aurora hero-aurora-teal bg-blob-teal absolute bottom-[-260px] left-[38%] h-[440px] w-[440px] rounded-full blur-3xl" />
      </div>

      <div className="container relative z-10">
        <div className="grid items-center gap-8 lg:grid-cols-[0.94fr_1.06fr] lg:gap-4">
          <div className="relative z-10 mx-auto w-full max-w-[620px] space-y-6 lg:mx-0 lg:space-y-7">
            <div className="hero-word inline-flex items-center gap-2.5 rounded-full border border-border/80 bg-kt-surface/85 px-4 py-2 shadow-soft backdrop-blur">
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-kt-success opacity-35 motion-reduce:animate-none" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-kt-success" />
              </span>
              <span className="text-xs font-semibold text-kt-text-secondary sm:text-sm">
                KosTrack • semua urusan kos, satu tempat
              </span>
            </div>

            <h1
              aria-label="Urusan kos lebih tertata, hari-hari lebih tenang."
              className="font-heading text-[2.65rem] font-extrabold leading-[1.08] tracking-[-0.045em] text-kt-text-primary sm:text-6xl lg:text-[4.15rem]"
            >
              <span aria-hidden="true" className="block">
                <AnimatedWords text="Urusan kos" />
              </span>
              <span aria-hidden="true" className="block">
                <AnimatedWords text="lebih tertata," startAt={2} />
              </span>
              <span aria-hidden="true" className="block text-kt-primary">
                <AnimatedWords text="hari-hari" startAt={4} />
              </span>
              <span aria-hidden="true" className="block font-medium text-kt-accent">
                <AnimatedWords text="lebih tenang." startAt={5} />
              </span>
            </h1>

            <p className="hero-word max-w-xl text-base leading-relaxed text-kt-text-secondary sm:text-lg">
              Tagihan, penghuni, komplain, dan serah terima kamar tersusun rapi
              dalam satu dashboard. Penghuni cukup buka tautan—{" "}
              <strong className="font-bold text-kt-text-primary">
                tanpa perlu membuat akun.
              </strong>
            </p>

            <div className="hero-word flex flex-wrap items-center gap-3">
              <Link href="/login">
                <Button size="lg" className="group gap-2 shadow-soft-lg">
                  Coba KosTrack
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Button>
              </Link>
              <a href="#fitur">
                <Button variant="outline" size="lg">
                  Lihat fitur
                </Button>
              </a>
            </div>

            <div className="hero-word flex flex-wrap gap-x-5 gap-y-2 pt-1 text-xs font-medium text-kt-text-secondary sm:text-sm">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-kt-success" />
                Untuk pemilik kos
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-kt-success" />
                Penghuni tanpa akun
              </span>
            </div>
          </div>

          <div
            ref={sceneRef}
            className="hero-visual relative mx-auto min-h-[490px] w-full max-w-[660px] lg:min-h-[570px]"
          >
            <KosIllustration className="hero-building absolute bottom-0 left-1/2 h-auto w-[min(150vw,660px)] max-w-none -translate-x-1/2" />

            <div
              data-parallax-speed="0.7"
              className="hero-parallax-card absolute left-0 top-[13%] z-20 hidden rounded-2xl border border-border/70 bg-kt-surface/95 p-3 shadow-soft-lg backdrop-blur sm:block"
            >
              <div className="hero-notification-float flex items-center gap-2.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-kt-accent-light text-kt-accent">
                  <BellRing className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-[11px] font-medium text-kt-text-secondary">
                    Pembayaran diterima
                  </p>
                  <p className="text-xs font-bold text-kt-text-primary">
                    Kamar 302 sudah membayar
                  </p>
                </div>
                <Check className="ml-1 h-4 w-4 shrink-0 text-kt-success" />
              </div>
            </div>

            <div
              data-parallax-speed="1.15"
              className="hero-parallax-card absolute bottom-[8%] left-[1%] z-20 hidden rounded-2xl border border-border/70 bg-kt-surface/95 p-3 shadow-soft-lg backdrop-blur md:block"
            >
              <div className="hero-notification-float flex items-center gap-2.5 [animation-delay:-2.2s]">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-kt-primary-light text-kt-primary-dark">
                  <CalendarClock className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-[11px] font-medium text-kt-text-secondary">
                    Pengingat terjadwal
                  </p>
                  <p className="text-xs font-bold text-kt-text-primary">
                    Tagihan jatuh tempo besok
                  </p>
                </div>
              </div>
            </div>

            <div className="hero-phone-float absolute right-[2%] top-1/2 z-10 w-[min(72vw,290px)] -translate-y-1/2 rounded-[2.6rem] border-[6px] border-kt-primary-dark bg-kt-bg-cream p-3 shadow-soft-lg dark:border-slate-700 sm:right-[6%] sm:w-[290px]">
              <div className="mx-auto mb-3 h-5 w-24 rounded-full bg-kt-primary-dark/90 dark:bg-slate-800" />
              <div
                id="hero-preview-panel"
                role="tabpanel"
                aria-labelledby={`hero-tab-${activeTab}`}
                className="min-h-[405px] rounded-[1.8rem] bg-kt-surface p-3.5 shadow-inner sm:min-h-[430px] sm:p-4"
              >
                {activeTab === "today" && <PhoneTodayPreview />}
                {activeTab === "tenant-link" && <PhoneTenantLinkPreview />}
                {activeTab === "whatsapp" && <PhoneWhatsAppPreview />}
                {activeTab === "handover" && <PhoneHandoverPreview />}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-col items-center gap-3 sm:mt-8">
          <div
            role="tablist"
            aria-label="Pratinjau fitur KosTrack"
            className="flex max-w-full gap-1.5 overflow-x-auto rounded-full border border-border/80 bg-kt-surface/90 p-1.5 shadow-soft backdrop-blur"
          >
            {HERO_TABS.map((tab, index) => {
              const isActive = tab.id === activeTab;
              return (
                <button
                  key={tab.id}
                  id={`hero-tab-${tab.id}`}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-controls="hero-preview-panel"
                  tabIndex={isActive ? 0 : -1}
                  onClick={() => setActiveTab(tab.id)}
                  onKeyDown={(event) => selectTabByKeyboard(event, index)}
                  className={cn(
                    "shrink-0 rounded-full px-3.5 py-2 text-[11px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:px-4 sm:text-xs",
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
          <p
            aria-live="polite"
            className="max-w-xl px-2 text-center text-xs leading-relaxed text-kt-text-secondary sm:text-sm"
          >
            {currentTab.caption}
          </p>
        </div>
      </div>
    </section>
  );
}

function AnimatedWords({
  text,
  startAt = 0,
}: {
  text: string;
  startAt?: number;
}) {
  const words = text.split(" ");

  return words.map((word, index) => (
    <span
      key={`${word}-${index}`}
      className="hero-word inline-block"
      style={{ animationDelay: `${(startAt + index) * 75}ms` }}
    >
      {word}
      {index < words.length - 1 ? "\u00a0" : ""}
    </span>
  ));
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
