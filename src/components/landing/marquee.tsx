"use client";

import * as React from "react";
import { MessageCircle, Quote, Star } from "lucide-react";
import { useInView } from "motion/react";
import { SectionHeader } from "@/components/section-header";

const OWNER_QUOTES = [
  {
    text: "Tagihan tiap kamar terlihat tanpa bongkar chat satu per satu.",
    author: "Rina",
    role: "Pemilik kos • contoh",
  },
  {
    text: "Bukti pembayaran tidak lagi tenggelam di percakapan.",
    author: "Arif",
    role: "Pemilik kos • contoh",
  },
  {
    text: "Catatan perbaikan membuat saya tahu apa yang perlu ditindaklanjuti.",
    author: "Maya",
    role: "Pengelola kos • contoh",
  },
  {
    text: "Status penghuni lebih mudah dicek saat pergantian shift.",
    author: "Dewi",
    role: "Penjaga kos • contoh",
  },
];

const TENANT_QUOTES = [
  {
    text: "Link-nya langsung menunjukkan nominal dan cara membayar.",
    author: "Dita",
    role: "Penghuni • contoh",
  },
  {
    text: "Aku bisa kirim bukti bayar dari HP tanpa memasang aplikasi.",
    author: "Rafi",
    role: "Penghuni • contoh",
  },
  {
    text: "Kalau ada kerusakan, foto dan laporannya terkirim di satu tempat.",
    author: "Nadia",
    role: "Penghuni • contoh",
  },
  {
    text: "Informasi kamar dan tagihannya jelas saat dibutuhkan.",
    author: "Bima",
    role: "Penghuni • contoh",
  },
];

export function Marquee() {
  const marqueeRef = React.useRef<HTMLDivElement | null>(null);
  const isInView = useInView(marqueeRef, { margin: "80px 0px" });

  return (
    <section className="overflow-hidden py-20 sm:py-28">
      <div className="container">
        <SectionHeader
          eyebrow="Cuplikan suasana"
          title={
            <>
              Alur yang lebih ringan{" "}
              <span className="font-normal text-kt-primary">
                untuk dua sisi
              </span>
            </>
          }
          description="Kutipan berikut adalah contoh ilustrasi, bukan testimoni pengguna KosTrack."
        />
      </div>

      <div
        ref={marqueeRef}
        data-visible={isInView}
        className="marquee-viewport group mt-10 space-y-3"
        aria-label="Kutipan contoh pemilik kos dan penghuni"
      >
        <MarqueeRow quotes={OWNER_QUOTES} direction="forward" />
        <MarqueeRow quotes={TENANT_QUOTES} direction="reverse" />
      </div>
    </section>
  );
}

function MarqueeRow({
  quotes,
  direction,
}: {
  quotes: typeof OWNER_QUOTES;
  direction: "forward" | "reverse";
}) {
  const repeatedQuotes = [...quotes, ...quotes];

  return (
    <div className="marquee-row">
      <div className={`marquee-track marquee-track--${direction}`}>
        {repeatedQuotes.map((quote, index) => {
          const isDuplicate = index >= quotes.length;
          return (
            <blockquote
              key={`${quote.author}-${index}`}
              aria-hidden={isDuplicate}
              className="marquee-quote"
            >
              <div className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-kt-primary-light text-kt-primary-dark">
                  {direction === "forward" ? (
                    <Quote className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  )}
                </span>
                <div>
                  <p className="text-sm font-semibold leading-relaxed text-kt-text-primary">
                    “{quote.text}”
                  </p>
                  <footer className="mt-3 flex items-center justify-between gap-5">
                    <span className="text-xs font-bold text-kt-primary">
                      {quote.author}
                      <span className="ml-2 font-medium text-kt-text-secondary">
                        {quote.role}
                      </span>
                    </span>
                    <span
                      aria-hidden="true"
                      className="flex gap-0.5 text-kt-accent"
                    >
                      <Star className="h-3 w-3 fill-current" />
                      <Star className="h-3 w-3 fill-current" />
                      <Star className="h-3 w-3 fill-current" />
                    </span>
                  </footer>
                </div>
              </div>
            </blockquote>
          );
        })}
      </div>
    </div>
  );
}
