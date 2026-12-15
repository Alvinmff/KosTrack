"use client";

import * as React from "react";
import {
  ArrowDownRight,
  LayoutDashboard,
  Timer,
  Workflow,
} from "lucide-react";
import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";
import { SectionHeader } from "@/components/section-header";

const IMPACT_ITEMS = [
  {
    id: "before",
    icon: Timer,
    target: 2,
    suffix: "jam",
    label: "Contoh waktu menagih dan merapikan catatan secara manual.",
    eyebrow: "Sebelumnya",
    tone: "impact-card-muted",
  },
  {
    id: "after",
    icon: ArrowDownRight,
    target: 10,
    suffix: "menit",
    label: "Ilustrasi waktu untuk meninjau tagihan yang sudah tersusun.",
    eyebrow: "Dengan alur tertata",
    tone: "impact-card-accent",
  },
  {
    id: "one-place",
    icon: LayoutDashboard,
    target: 1,
    suffix: "dashboard",
    label: "Tagihan, penghuni, komplain, dan serah terima dalam satu tempat.",
    eyebrow: "Lebih terhubung",
    tone: "impact-card-primary",
  },
];

export function ImpactNumbers() {
  return (
    <section className="bg-kt-surface/65 py-20 dark:bg-kt-surface/35 sm:py-28">
      <div className="container">
        <SectionHeader
          eyebrow="Dampak dalam keseharian"
          title={
            <>
              Lebih sedikit{" "}
              <span className="font-normal text-kt-primary">
                urusan tercecer
              </span>
            </>
          }
          description="Satu gambaran sederhana tentang waktu dan informasi yang bisa lebih tertata."
        />

        <div className="mt-5 text-center text-xs text-kt-text-secondary">
          Angka berikut hanya contoh ilustrasi, bukan hasil pengukuran pengguna.
        </div>

        <div className="mx-auto mt-10 grid max-w-5xl gap-4 md:grid-cols-3">
          {IMPACT_ITEMS.map((item) => (
            <ImpactCard key={item.id} item={item} />
          ))}
        </div>
      </div>
    </section>
  );
}

function ImpactCard({
  item,
}: {
  item: (typeof IMPACT_ITEMS)[number];
}) {
  const ref = React.useRef<HTMLDivElement | null>(null);
  const isInView = useInView(ref, { once: true, amount: 0.6 });
  const reducedMotion = useReducedMotion();
  const count = useMotionValue(0);
  const rounded = useTransform(count, (latest) => Math.round(latest));
  const Icon = item.icon;

  React.useEffect(() => {
    if (!isInView) return;
    if (reducedMotion) {
      count.set(item.target);
      return;
    }

    const animation = animate(count, item.target, {
      duration: 1.15,
      ease: "easeOut",
    });

    return () => animation.stop();
  }, [count, isInView, item.target, reducedMotion]);

  return (
    <article
      ref={ref}
      className={`rounded-[1.75rem] border border-border/60 p-6 shadow-soft sm:p-7 ${item.tone}`}
    >
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-bold uppercase tracking-[0.15em] opacity-75">
          {item.eyebrow}
        </span>
        <Icon className="h-5 w-5" aria-hidden="true" />
      </div>
      <div className="mt-8 flex items-baseline gap-2">
        <motion.span className="font-heading text-5xl font-extrabold tabular-nums tracking-tight">
          {rounded}
        </motion.span>
        <span className="text-sm font-bold">{item.suffix}</span>
      </div>
      <p className="mt-4 max-w-xs text-sm leading-relaxed opacity-85">
        {item.label}
      </p>
      {item.id === "before" && (
        <div className="mt-5 flex items-center gap-2 text-xs font-semibold text-kt-text-secondary">
          <Workflow className="h-4 w-4" aria-hidden="true" />
          Rekap dari banyak catatan
        </div>
      )}
    </article>
  );
}
