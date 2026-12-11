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
  { href: "#cara-kerja", label: "Cara Kerja" },
  { href: "/tur-virtual", label: "Tur 3D" },
  { href: "#faq", label: "FAQ" },
];

/**
 * Navigasi atas landing page dengan tombol pil dan dukungan menu mobile.
 */
export function LandingNavbar() {
  const [open, setOpen] = React.useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/85 backdrop-blur-md">
      <div className="container flex h-20 items-center justify-between gap-4">
        <Link href="/" className="focus:outline-none">
          <KosTrackLogo />
        </Link>

        {/* Tautan Desktop */}
        <nav className="hidden items-center gap-7 md:flex">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm font-semibold text-kt-text-secondary transition-colors hover:text-kt-primary"
            >
              {item.label}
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
          <Link href="/login">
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
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {/* Menu Mobile */}
      {open && (
        <div className="border-t border-border/60 bg-kt-surface px-5 py-4 md:hidden">
          <nav className="flex flex-col gap-3">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="rounded-xl px-3 py-2 text-sm font-semibold text-kt-text-primary hover:bg-muted"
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
