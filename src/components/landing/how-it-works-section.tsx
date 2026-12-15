"use client";

import * as React from "react";
import {
  CheckCircle2,
  MessageCircle,
  Send,
  ShieldCheck,
} from "lucide-react";
import {
  motion,
  useReducedMotion,
  useMotionValue,
  useScroll,
  useTransform,
} from "motion/react";
import { SectionHeader } from "@/components/section-header";

const STEPS = [
  {
    number: "01",
    icon: Send,
    title: "Kirim link tagihan",
    description:
      "KosTrack menyiapkan detail tagihan. Bagikan tautan unik kepada penghuni melalui WhatsApp.",
    note: "Pemilik kos",
  },
  {
    number: "02",
    icon: MessageCircle,
    title: "Penghuni bayar & unggah bukti",
    description:
      "Penghuni membuka link tanpa akun, melihat instruksi pembayaran, lalu mengirim bukti transfer.",
    note: "Tanpa instal aplikasi",
  },
  {
    number: "03",
    icon: CheckCircle2,
    title: "Pemilik verifikasi",
    description:
      "Periksa bukti, perbarui status menjadi lunas, dan simpan jejak transaksi di dashboard.",
    note: "Status langsung tercatat",
  },
];

export function HowItWorksSection() {
  const sectionRef = React.useRef<HTMLElement | null>(null);
  const reducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start 78%", "end 48%"],
  });
  const lineProgress = useTransform(scrollYProgress, [0, 0.88], [0, 1]);
  const staticLineProgress = useMotionValue(1);

  return (
    <section
      ref={sectionRef}
      id="cara-kerja"
      className="relative overflow-hidden bg-kt-surface/70 py-20 dark:bg-kt-surface/40 sm:py-28"
    >
      <div className="container">
        <SectionHeader
          eyebrow="Alur yang sederhana"
          title={
            <>
              Tiga langkah,{" "}
              <span className="font-normal text-kt-primary">
                urusan lebih jelas
              </span>
            </>
          }
          description="Penghuni tetap memakai WhatsApp seperti biasa. KosTrack membantu merapikan alur di baliknya."
        />

        <div className="relative mt-14">
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute left-0 right-0 top-0 z-0 hidden h-14 w-full md:block"
            viewBox="0 0 1200 56"
            preserveAspectRatio="none"
          >
            <motion.path
              d="M200 28H1000"
              pathLength={1}
              stroke="var(--kt-accent)"
              strokeDasharray="8 12"
              strokeLinecap="round"
              strokeWidth="3"
              style={{
                pathLength: reducedMotion ? staticLineProgress : lineProgress,
              }}
            />
          </svg>

          <div className="relative z-10 grid gap-5 md:grid-cols-3 md:gap-6">
            {STEPS.map((step, index) => {
              const Icon = step.icon;
              return (
                <article
                  key={step.number}
                  className="flex flex-col items-center text-center"
                >
                  <motion.div
                    initial={
                      reducedMotion
                        ? false
                        : { opacity: 0, scale: 0.82, rotate: -8 }
                    }
                    whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
                    viewport={{ once: true, amount: 0.6 }}
                    transition={{
                      duration: reducedMotion ? 0 : 0.5,
                      delay: reducedMotion ? 0 : index * 0.1,
                      ease: [0.2, 0.75, 0.25, 1],
                    }}
                    className="relative z-10 flex h-14 w-14 items-center justify-center rounded-2xl border-[5px] border-background bg-kt-primary text-white shadow-soft dark:text-kt-primary-dark"
                  >
                    <Icon className="h-6 w-6" aria-hidden="true" />
                  </motion.div>

                  <div className="mt-4 w-full rounded-[1.75rem] border border-border/70 bg-background p-5 text-left shadow-soft sm:p-7">
                    <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-kt-accent">
                      <span>Langkah {step.number}</span>
                    </div>
                    <h3 className="mt-2 font-heading text-xl font-extrabold text-kt-text-primary">
                      {step.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-kt-text-secondary">
                      {step.description}
                    </p>
                    <span className="mt-5 inline-flex items-center gap-2 rounded-full bg-muted px-3 py-1.5 text-[11px] font-semibold text-kt-text-secondary">
                      <ShieldCheck className="h-3.5 w-3.5 text-kt-primary" />
                      {step.note}
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
