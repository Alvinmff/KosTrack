"use client";

import * as React from "react";
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react";
import { CalendarClock, Camera, ClipboardCheck } from "lucide-react";

const STORIES = [
  {
    time: "07.00 • PAGI",
    title: "Tagihan datang, catatan sudah siap.",
    description:
      "Pengingat otomatis mengikuti tanggal masuk tiap penghuni. Kirim tautan tagihan dan lihat status pembayaran tanpa mencari-cari chat lama.",
    icon: CalendarClock,
  },
  {
    time: "16.30 • SORE",
    title: "Komplain tercatat sampai selesai.",
    description:
      "Penghuni mengirim foto kerusakan lewat tautan mereka. Pemilik bisa mencatat progres perbaikan tanpa kehilangan konteks percakapan.",
    icon: Camera,
  },
  {
    time: "20.00 • MALAM",
    title: "Serah terima kamar lebih tenang.",
    description:
      "Checklist dan foto kondisi kamar saat masuk maupun keluar membantu kedua pihak meninjau kondisi serta rincian deposit dengan jelas.",
    icon: ClipboardCheck,
  },
];

const WINDOWS = [
  { x: 290, y: 170 },
  { x: 385, y: 170 },
  { x: 480, y: 170 },
  { x: 290, y: 248 },
  { x: 385, y: 248 },
  { x: 480, y: 248 },
  { x: 315, y: 326 },
  { x: 480, y: 326 },
];

export function DayNightScroll() {
  const sectionRef = React.useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });
  const [activeStory, setActiveStory] = React.useState(0);

  const skyColor = useTransform(
    scrollYProgress,
    [0, 0.48, 1],
    ["#CDEAE5", "#FDE3CF", "#0A3331"]
  );
  const nightOpacity = useTransform(
    scrollYProgress,
    [0, 0.5, 0.78, 1],
    [0, 0, 0.38, 0.78]
  );
  const sunX = useTransform(scrollYProgress, [0, 0.72], ["-1vw", "38vw"]);
  const sunY = useTransform(scrollYProgress, [0, 0.5, 0.72], ["0px", "34vh", "58vh"]);
  const sunOpacity = useTransform(scrollYProgress, [0, 0.48, 0.72], [1, 0.9, 0]);
  const moonOpacity = useTransform(scrollYProgress, [0.62, 0.82, 1], [0, 1, 1]);
  const moonY = useTransform(scrollYProgress, [0.62, 1], ["20px", "-10px"]);
  const progressScale = useTransform(scrollYProgress, [0, 1], [0.04, 1]);

  useMotionValueEvent(scrollYProgress, "change", (value) => {
    if (reducedMotion) return;
    const nextStory = value < 0.34 ? 0 : value < 0.68 ? 1 : 2;
    setActiveStory((current) => (current === nextStory ? current : nextStory));
  });

  return (
    <section
      ref={sectionRef}
      id="sehari-di-kos"
      aria-label="Sehari mengelola kos bersama KosTrack"
      className="relative h-[280vh] bg-kt-cream"
    >
      <div className="sticky top-20 h-[calc(100svh-5rem)] overflow-hidden">
        <motion.div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            backgroundColor: reducedMotion ? "#CDEAE5" : skyColor,
          }}
        />
        <div className="day-scene-horizon absolute inset-x-0 bottom-0 h-[38%]" />

        <motion.div
          aria-hidden="true"
          className="absolute left-[13%] top-[24%] z-[5] h-16 w-16 rounded-full bg-[#F28C4B] shadow-[0_0_80px_24px_rgba(242,140,75,0.22)] sm:h-20 sm:w-20"
          style={{
            x: reducedMotion ? 0 : sunX,
            y: reducedMotion ? 0 : sunY,
            opacity: reducedMotion ? 1 : sunOpacity,
          }}
        />

        <div aria-hidden="true" className="day-scene-cloud day-scene-cloud-one" />
        <div aria-hidden="true" className="day-scene-cloud day-scene-cloud-two" />

        <motion.div
          aria-hidden="true"
          className="absolute right-[15%] top-[16%] z-[5] h-14 w-14 rounded-full bg-[#FDE3CF] shadow-[0_0_50px_15px_rgba(253,227,207,0.18)] sm:h-16 sm:w-16"
          style={{
            y: reducedMotion ? 0 : moonY,
            opacity: reducedMotion ? 0 : moonOpacity,
          }}
        >
          <span className="absolute left-3 top-3 h-2 w-2 rounded-full bg-[#F28C4B]/40" />
          <span className="absolute bottom-3 right-3 h-3 w-3 rounded-full bg-[#F28C4B]/30" />
        </motion.div>

        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[3] bg-[#0A3331]"
          style={{ opacity: reducedMotion ? 0 : nightOpacity }}
        />

        <DayNightHouse
          progress={scrollYProgress}
          reducedMotion={Boolean(reducedMotion)}
        />
        <SceneStars progress={scrollYProgress} reducedMotion={Boolean(reducedMotion)} />

        <div className="absolute left-5 right-5 top-5 z-20 sm:left-8 sm:top-8 lg:left-[max(3rem,calc((100vw-1200px)/2))]">
          <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.2em] text-kt-primary-dark/70 dark:text-kt-text-secondary">
            Satu hari di Kos Harmoni
          </p>
          <div className="relative min-h-[238px] max-w-[410px] sm:min-h-[230px]">
            {STORIES.map((story, index) => (
              <StoryCard
                key={story.time}
                story={story}
                index={index}
                activeStory={activeStory}
                progress={scrollYProgress}
                reducedMotion={Boolean(reducedMotion)}
              />
            ))}
          </div>
        </div>

        <div
          aria-hidden="true"
          className="absolute bottom-6 left-5 right-5 z-20 flex items-center justify-between gap-5 sm:bottom-8 sm:left-8 sm:right-8 lg:left-[max(3rem,calc((100vw-1200px)/2))] lg:right-[max(3rem,calc((100vw-1200px)/2))]"
        >
          <div className="flex items-center gap-2">
            {STORIES.map((story, index) => (
              <span
                key={story.time}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  activeStory === index
                    ? "w-8 bg-kt-accent"
                    : "w-1.5 bg-kt-primary-dark/35 dark:bg-white/45"
                }`}
              />
            ))}
          </div>
          <div className="flex items-center gap-3 rounded-full border border-white/40 bg-white/70 px-4 py-2 text-xs font-semibold text-kt-primary-dark shadow-soft backdrop-blur-md dark:border-white/10 dark:bg-kt-primary-dark/80 dark:text-white">
            <span aria-live="polite">
              0{activeStory + 1} <span className="opacity-50">/</span> 03
            </span>
            <span className="h-1.5 w-20 overflow-hidden rounded-full bg-kt-primary/15">
              <motion.span
                className="block h-full origin-left rounded-full bg-kt-accent"
                style={{
                  scaleX: reducedMotion ? 0.34 : progressScale,
                }}
              />
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

function StoryCard({
  story,
  index,
  activeStory,
  progress,
  reducedMotion,
}: {
  story: (typeof STORIES)[number];
  index: number;
  activeStory: number;
  progress: MotionValue<number>;
  reducedMotion: boolean;
}) {
  const ranges = [
    [0, 0.08, 0.28, 0.4],
    [0.24, 0.36, 0.6, 0.72],
    [0.58, 0.72, 0.92, 1],
  ][index];
  const opacity = useTransform(
    progress,
    ranges,
    index === 2 ? [0, 1, 1, 1] : [0, 1, 1, 0]
  );
  const y = useTransform(progress, ranges, [16, 0, 0, -12]);
  const Icon = story.icon;
  const isActive = activeStory === index;

  return (
    <motion.article
      aria-hidden={!isActive}
      className="absolute inset-0 rounded-[1.75rem] border border-white/70 bg-[#FBF8F2]/90 p-5 shadow-[0_24px_70px_-30px_rgba(10,51,49,0.35)] backdrop-blur-xl sm:p-6"
      style={{
        opacity: reducedMotion ? (isActive ? 1 : 0) : opacity,
        y: reducedMotion ? 0 : y,
        pointerEvents: isActive ? "auto" : "none",
      }}
    >
      <div className="flex h-full flex-col justify-between">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#CDEAE5] text-[#0A3331]">
            <Icon className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="text-[11px] font-bold tracking-[0.15em] text-[#5E6F6D]">
            {story.time}
          </span>
        </div>
        <div className="mt-5">
          <h2 className="max-w-sm font-heading text-xl font-extrabold leading-tight text-[#1B2B2A] sm:text-2xl">
            {story.title}
          </h2>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-[#5E6F6D]">
            {story.description}
          </p>
        </div>
      </div>
    </motion.article>
  );
}

function DayNightHouse({
  progress,
  reducedMotion,
}: {
  progress: MotionValue<number>;
  reducedMotion: boolean;
}) {
  const wallColor = useTransform(
    progress,
    [0, 0.56, 1],
    ["#FBF8F2", "#FDE3CF", "#0F4C4A"]
  );
  const roofColor = useTransform(
    progress,
    [0, 0.58, 1],
    ["#0F4C4A", "#7C5040", "#0A3331"]
  );

  return (
    <svg
      aria-hidden="true"
      className="day-night-house absolute bottom-[8%] left-1/2 z-10 h-auto w-[min(96vw,760px)] -translate-x-1/2"
      viewBox="0 0 800 520"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      focusable="false"
    >
      <ellipse cx="405" cy="478" rx="336" ry="27" fill="#0A3331" opacity=".12" />

      <g>
        <path d="M118 452V300" stroke="#0A3331" strokeWidth="14" strokeLinecap="round" />
        <circle cx="118" cy="274" r="52" fill="#2F9E6E" />
        <circle cx="88" cy="300" r="34" fill="#CDEAE5" />
        <circle cx="151" cy="300" r="34" fill="#0F4C4A" />
        <circle cx="118" cy="243" r="33" fill="#2F9E6E" />
      </g>

      <motion.path
        d="m225 151 211-91 211 91-11 20H236l-11-20Z"
        style={{ fill: reducedMotion ? "#0F4C4A" : roofColor }}
      />
      <motion.rect
        x="246"
        y="160"
        width="380"
        height="300"
        rx="10"
        style={{ fill: reducedMotion ? "#FBF8F2" : wallColor }}
      />
      <path d="M246 258h380M246 356h380" stroke="#0A3331" strokeWidth="5" opacity=".25" />
      <path d="M246 160h380" stroke="#F28C4B" strokeWidth="9" strokeLinecap="round" />

      {WINDOWS.map((window, index) => (
        <SceneWindow
          key={`${window.x}-${window.y}`}
          x={window.x}
          y={window.y}
          index={index}
          progress={progress}
          reducedMotion={reducedMotion}
        />
      ))}

      <path d="M397 365h78v95h-78z" fill="#0A3331" />
      <path d="M405 374h60v86h-60z" fill="#0F4C4A" />
      <circle cx="455" cy="418" r="3" fill="#F28C4B" />
      <path d="M384 365h104" stroke="#F28C4B" strokeWidth="7" strokeLinecap="round" />
      <text
        x="436"
        y="347"
        textAnchor="middle"
        fill="#5E6F6D"
        fontSize="12"
        fontWeight="700"
        letterSpacing="2"
      >
        KOS HARMONI
      </text>

      <g transform="translate(646 423)">
        <circle cx="25" cy="37" r="13" fill="#0A3331" />
        <circle cx="84" cy="37" r="13" fill="#0A3331" />
        <circle cx="25" cy="37" r="5" fill="#CDEAE5" />
        <circle cx="84" cy="37" r="5" fill="#CDEAE5" />
        <path
          d="m25 36 13-23h28l18 25H55L42 25l-7 12H25Zm41-23-7-11h14l9 11"
          fill="#F28C4B"
          stroke="#0A3331"
          strokeWidth="4"
          strokeLinejoin="round"
        />
      </g>

      <path d="M690 460h42l-5 24h-31l-6-24Z" fill="#F28C4B" />
      <path d="M687 459h48" stroke="#0A3331" strokeWidth="5" strokeLinecap="round" />
      <path d="M698 451c0-9 7-14 14-14s14 5 14 14" stroke="#2F9E6E" strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}

function SceneWindow({
  x,
  y,
  index,
  progress,
  reducedMotion,
}: {
  x: number;
  y: number;
  index: number;
  progress: MotionValue<number>;
  reducedMotion: boolean;
}) {
  const start = 0.22 + index * 0.065;
  const light = useTransform(progress, [start, start + 0.14], [0.08, 1]);

  return (
    <g>
      <rect x={x} y={y} width="58" height="52" rx="6" fill="#0A3331" />
      <motion.rect
        x={x + 5}
        y={y + 5}
        width="48"
        height="42"
        rx="3"
        fill="#F28C4B"
        style={{ opacity: reducedMotion ? 0.36 : light }}
      />
      <motion.rect
        x={x + 9}
        y={y + 9}
        width="40"
        height="34"
        rx="2"
        fill="#FDE3CF"
        style={{ opacity: reducedMotion ? 0.28 : light }}
      />
      <path
        d={`M${x + 29} ${y + 5}v42M${x + 5} ${y + 26}h48`}
        stroke="#0A3331"
        strokeWidth="3"
        opacity=".65"
      />
    </g>
  );
}

function SceneStars({
  progress,
  reducedMotion,
}: {
  progress: MotionValue<number>;
  reducedMotion: boolean;
}) {
  const opacity = useTransform(progress, [0.62, 0.86, 1], [0, 0.8, 1]);

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[5]"
      style={{ opacity: reducedMotion ? 0 : opacity }}
    >
      <span className="day-scene-star left-[70%] top-[18%]" />
      <span className="day-scene-star left-[82%] top-[30%]" />
      <span className="day-scene-star left-[60%] top-[12%]" />
      <span className="day-scene-star left-[91%] top-[15%]" />
      <span className="day-scene-star left-[50%] top-[20%]" />
    </motion.div>
  );
}
