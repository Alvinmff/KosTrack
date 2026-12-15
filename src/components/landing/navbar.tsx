"use client";

import * as React from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { KosTrackLogo } from "@/components/kostrack-logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";

const NAV_LINKS = [
  { href: "#masalah", label: "Masalah" },
  { href: "#fitur", label: "Fitur" },
  { href: "#denah", label: "Denah" },
  { href: "#cara-kerja", label: "Cara Kerja" },
  { href: "/tur-virtual", label: "Tur 3D" },
  { href: "#faq", label: "FAQ" },
];

/**
 * Navigasi atas landing page dengan tombol pil dan dukungan menu mobile.
 */
export function LandingNavbar() {
  const [open, setOpen] = React.useState(false);
  const [scrolled, setScrolled] = React.useState(false);
  const [activeSection, setActiveSection] = React.useState("");

  React.useEffect(() => {
    const updateScrolled = () => setScrolled(window.scrollY > 12);
    updateScrolled();
    window.addEventListener("scroll", updateScrolled, { passive: true });

    return () => window.removeEventListener("scroll", updateScrolled);
  }, []);

  React.useEffect(() => {
    const sections = NAV_LINKS.filter((item) => item.href.startsWith("#"))
      .map((item) => document.querySelector<HTMLElement>(item.href))
      .filter((section): section is HTMLElement => section !== null);

    const observer = new IntersectionObserver(
      () => {
        const currentSection = sections
          .filter((section) => {
            const bounds = section.getBoundingClientRect();
            return bounds.top <= window.innerHeight * 0.55 && bounds.bottom > 96;
          })
          .sort(
            (first, second) =>
              second.getBoundingClientRect().top -
              first.getBoundingClientRect().top
          )[0];

        setActiveSection(currentSection ? `#${currentSection.id}` : "");
      },
      { rootMargin: "-15% 0px -45% 0px", threshold: 0 }
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  const moveMagneticButton = (event: React.PointerEvent<HTMLAnchorElement>) => {
    if (event.pointerType !== "mouse") return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - bounds.left - bounds.width / 2) * 0.1;
    const y = (event.clientY - bounds.top - bounds.height / 2) * 0.1;
    event.currentTarget.style.setProperty("--mag-x", `${x}px`);
    event.currentTarget.style.setProperty("--mag-y", `${y}px`);
  };

  return (
    <header
      className={`sticky top-0 z-40 border-b transition-all duration-300 ${
        scrolled
          ? "border-border/70 bg-background/80 shadow-soft backdrop-blur-xl"
          : "border-transparent bg-background/30 backdrop-blur-sm"
      }`}
    >
      <div className="container flex h-20 items-center justify-between gap-4">
        <Link
          href="/"
          aria-label="KosTrack — beranda"
          className="rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4"
        >
          <KosTrackLogo />
        </Link>

        {/* Tautan Desktop */}
        <nav className="hidden items-center gap-4 md:flex xl:gap-7">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={activeSection === item.href ? "location" : undefined}
              className={`relative whitespace-nowrap rounded-full px-1 py-2 text-sm font-semibold transition-colors hover:text-kt-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                activeSection === item.href
                  ? "text-kt-primary dark:text-kt-primary-light"
                  : "text-kt-text-secondary"
              }`}
            >
              {item.label}
              {activeSection === item.href && (
                <span
                  aria-hidden="true"
                  className="absolute -bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-kt-accent"
                />
              )}
            </Link>
          ))}
        </nav>

        {/* Aksi Kanan */}
        <div className="hidden items-center gap-3 md:flex">
          <ThemeToggle />
          <Link href="/login">
            <Button variant="ghost" size="sm">
              Masuk Pemilik
            </Button>
          </Link>
          <Link
            href="/login"
            className="nav-magnetic rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4"
            onPointerMove={moveMagneticButton}
            onPointerLeave={(event) => {
              event.currentTarget.style.setProperty("--mag-x", "0px");
              event.currentTarget.style.setProperty("--mag-y", "0px");
            }}
          >
            <Button size="default">Kelola Kos Sekarang</Button>
          </Link>
        </div>

        {/* Tombol Mobile */}
        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle />
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Tutup menu" : "Buka menu"}
            aria-expanded={open}
            aria-controls="navigasi-mobile"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {/* Menu Mobile */}
      {open && (
        <div className="border-t border-border/60 bg-kt-surface px-5 py-4 md:hidden">
          <nav id="navigasi-mobile" className="flex flex-col gap-3">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                aria-current={activeSection === item.href ? "location" : undefined}
                className={`rounded-xl px-3 py-2 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                  activeSection === item.href
                    ? "bg-muted text-kt-primary dark:text-kt-primary-light"
                    : "text-kt-text-primary hover:bg-muted"
                }`}
              >
                {item.label}
              </Link>
            ))}
            <div className="mt-2 flex flex-col gap-2 border-t border-border/60 pt-3">
              <Link href="/login" onClick={() => setOpen(false)}>
                <Button className="w-full">Masuk ke Dashboard</Button>
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
