"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useInView, useReducedMotion } from "motion/react";
import { Button } from "@/components/ui/button";

export function FinalCta() {
  const ctaRef = React.useRef<HTMLDivElement | null>(null);
  const isInView = useInView(ctaRef, { margin: "80px 0px" });
  const reducedMotion = useReducedMotion();

  return (
    <section className="container py-10 sm:py-14">
      <div
        ref={ctaRef}
        data-visible={isInView}
        className="final-cta relative isolate overflow-hidden rounded-[2rem] bg-gradient-to-br from-kt-primary-dark via-kt-primary to-kt-primary px-6 py-10 text-white shadow-soft-lg sm:px-10 sm:py-14 lg:px-14"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-32 h-80 w-80 rounded-full bg-kt-primary-light/20 blur-3xl"
        />
        <div aria-hidden="true" className="final-cta-stars">
          <span className="cta-star left-[18%] top-[20%]" />
          <span className="cta-star left-[37%] top-[12%] [animation-delay:-1.6s]" />
          <span className="cta-star left-[54%] top-[30%] [animation-delay:-2.4s]" />
          <span className="cta-star right-[28%] top-[17%] [animation-delay:-0.8s]" />
          <span className="cta-star right-[12%] top-[42%] [animation-delay:-3.2s]" />
          <span className="cta-star right-[42%] top-[63%] [animation-delay:-1.1s]" />
        </div>

        <div className="relative z-10 grid items-center gap-8 lg:grid-cols-[1fr_0.85fr]">
          <div className="max-w-xl">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-kt-primary-light">
              Kos lebih tertata, pikiran lebih lega
            </p>
            <h2
              id="final-cta-title"
              className="mt-4 font-heading text-3xl font-extrabold leading-tight sm:text-4xl"
            >
              Mulai kelola kos dengan lebih tenang.
            </h2>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-white/80 sm:text-base">
              Lihat tagihan, kamar, dan kabar penghuni dalam satu alur yang
              mudah diikuti.
            </p>
            <Link href="/login" className="mt-7 inline-flex">
              <Button
                variant="accent"
                size="lg"
                className="gap-2 text-[#1B2B2A] shadow-glow"
              >
                Coba KosTrack
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>

          <NightHouse
            active={isInView}
            reducedMotion={Boolean(reducedMotion)}
          />
        </div>
      </div>
    </section>
  );
}

function NightHouse({
  active,
  reducedMotion,
}: {
  active: boolean;
  reducedMotion: boolean;
}) {
  return (
    <svg
      aria-hidden="true"
      className="mx-auto w-full max-w-[420px] select-none"
      viewBox="0 0 460 300"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      focusable="false"
      data-visible={active && !reducedMotion}
    >
      <ellipse cx="232" cy="272" rx="190" ry="17" fill="#071F1E" opacity=".35" />
      <path d="m93 94 137-62 137 62-8 15H101l-8-15Z" fill="#0A3331" stroke="#CDEAE5" strokeOpacity=".3" strokeWidth="3" />
      <rect x="110" y="106" width="240" height="159" rx="8" fill="#0A3331" stroke="#CDEAE5" strokeOpacity=".55" strokeWidth="3" />
      <path d="M110 160h240M110 211h240" stroke="#CDEAE5" strokeOpacity=".24" strokeWidth="2" />
      <path d="M110 107h240" stroke="#F28C4B" strokeWidth="5" strokeLinecap="round" />

      <g className="final-cta-window final-cta-window-one">
        <rect x="132" y="122" width="42" height="28" rx="4" fill="#F28C4B" />
        <rect x="137" y="127" width="32" height="18" rx="2" fill="#FDE3CF" />
        <path d="M153 127v18m-16-9h32" stroke="#0A3331" strokeWidth="2" />
      </g>
      <g className="final-cta-window final-cta-window-two">
        <rect x="207" y="122" width="42" height="28" rx="4" fill="#F28C4B" />
        <rect x="212" y="127" width="32" height="18" rx="2" fill="#FDE3CF" />
        <path d="M228 127v18m-16-9h32" stroke="#0A3331" strokeWidth="2" />
      </g>
      <g className="final-cta-window final-cta-window-three">
        <rect x="282" y="122" width="42" height="28" rx="4" fill="#F28C4B" />
        <rect x="287" y="127" width="32" height="18" rx="2" fill="#FDE3CF" />
        <path d="M303 127v18m-16-9h32" stroke="#0A3331" strokeWidth="2" />
      </g>
      <g className="final-cta-window final-cta-window-four">
        <rect x="132" y="174" width="42" height="28" rx="4" fill="#F28C4B" />
        <rect x="137" y="179" width="32" height="18" rx="2" fill="#FDE3CF" />
        <path d="M153 179v18m-16-9h32" stroke="#0A3331" strokeWidth="2" />
      </g>
      <g className="final-cta-window final-cta-window-five">
        <rect x="282" y="174" width="42" height="28" rx="4" fill="#F28C4B" />
        <rect x="287" y="179" width="32" height="18" rx="2" fill="#FDE3CF" />
        <path d="M303 179v18m-16-9h32" stroke="#0A3331" strokeWidth="2" />
      </g>

      <path d="M207 211h50v54h-50z" fill="#072422" />
      <path d="M214 218h36v47h-36z" fill="#0F4C4A" />
      <circle cx="242" cy="243" r="2" fill="#F28C4B" />
      <circle cx="390" cy="74" r="22" fill="#FDE3CF" opacity=".9" />
      <circle cx="398" cy="67" r="22" fill="#0F4C4A" />

      <g className="final-cta-tree">
        <path d="M65 264V189" stroke="#072422" strokeWidth="8" strokeLinecap="round" />
        <circle cx="65" cy="169" r="28" fill="#2F9E6E" />
        <circle cx="46" cy="184" r="20" fill="#CDEAE5" />
        <circle cx="84" cy="185" r="20" fill="#0F4C4A" />
      </g>
    </svg>
  );
}
