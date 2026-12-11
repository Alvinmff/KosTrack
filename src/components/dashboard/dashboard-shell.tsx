"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import type { UserRole } from "@prisma/client";
import {
  BedDouble,
  CalendarHeart,
  ClipboardCheck,
  FileText,
  History,
  LogOut,
  Menu,
  Settings,
  Users,
  Wrench,
  X,
  WalletCards,
} from "lucide-react";
import { KosTrackLogo } from "@/components/kostrack-logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { USER_ROLE_LABEL } from "@/lib/constants";
import { cn } from "@/lib/utils";

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  roles?: UserRole[];
}

const NAV_ITEMS: NavItem[] = [
  { href: "/dashboard", label: "Hari Ini", icon: CalendarHeart },
  { href: "/dashboard/kamar", label: "Kamar", icon: BedDouble },
  {
    href: "/dashboard/penghuni",
    label: "Penghuni & Kontrak",
    icon: Users,
  },
  { href: "/dashboard/tagihan", label: "Tagihan", icon: FileText },
  {
    href: "/dashboard/keuangan",
    label: "Manajemen Keuangan",
    icon: WalletCards,
    roles: ["OWNER", "MANAGER"],
  },
  { href: "/dashboard/komplain", label: "Komplain", icon: Wrench },
  {
    href: "/dashboard/serah-terima",
    label: "Serah Terima",
    icon: ClipboardCheck,
  },
  {
    href: "/dashboard/audit-log",
    label: "Audit Log",
    icon: History,
    roles: ["OWNER", "MANAGER"],
  },
  {
    href: "/dashboard/pengaturan",
    label: "Pengaturan",
    icon: Settings,
    roles: ["OWNER"],
  },
];

interface DashboardShellProps {
  user: {
    name: string;
    email: string;
    role: UserRole;
  };
  kosName: string;
  children: React.ReactNode;
}

/**
 * Kerangka tata letak dashboard pemilik/pengelola dengan sidebar responsif dan top bar.
 */
export function DashboardShell({
  user,
  kosName,
  children,
}: DashboardShellProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const visibleNav = NAV_ITEMS.filter(
    (item) => !item.roles || item.roles.includes(user.role)
  );

  const navContent = (
    <div className="flex h-full flex-col justify-between p-5">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Link href="/dashboard" onClick={() => setMobileOpen(false)}>
            <KosTrackLogo />
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="rounded-xl p-1.5 text-kt-text-secondary hover:bg-muted lg:hidden"
            aria-label="Tutup navigasi"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="rounded-2xl bg-kt-primary-light/50 px-4 py-3 dark:bg-kt-primary-light/30">
          <p className="text-[11px] font-bold uppercase tracking-wider text-kt-primary">
            Properti Aktif
          </p>
          <p className="mt-0.5 truncate font-heading text-sm font-bold text-kt-text-primary">
            {kosName}
          </p>
        </div>

        <nav className="space-y-1.5" aria-label="Menu Dashboard">
          {visibleNav.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/dashboard"
                ? pathname === "/dashboard"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex items-center gap-3 rounded-2xl px-4 py-2.5 text-sm font-semibold transition-all",
                  isActive
                    ? "bg-kt-primary text-white shadow-soft dark:text-kt-primary-dark"
                    : "text-kt-text-secondary hover:bg-muted hover:text-kt-text-primary"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Info Pengguna & Keluar */}
      <div className="mt-6 space-y-3 border-t border-border/70 pt-4">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-kt-text-primary">
              {user.name}
            </p>
            <p className="truncate text-xs text-kt-text-secondary">
              {user.email}
            </p>
          </div>
          <Badge variant="accent">{USER_ROLE_LABEL[user.role]}</Badge>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="w-full justify-center gap-2"
        >
          <LogOut className="h-4 w-4" />
          Keluar
        </Button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="flex min-h-screen">
        {/* Sidebar Desktop */}
        <aside className="hidden w-72 shrink-0 border-r border-border/70 bg-kt-surface lg:block">
          <div className="sticky top-0 h-screen overflow-y-auto">
            {navContent}
          </div>
        </aside>

        {/* Drawer Mobile */}
        {mobileOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div
              className="fixed inset-0 bg-black/40 backdrop-blur-xs"
              onClick={() => setMobileOpen(false)}
            />
            <aside className="relative z-10 w-72 max-w-[85vw] bg-kt-surface shadow-soft-lg">
              {navContent}
            </aside>
          </div>
        )}

        {/* Area Konten Utama */}
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border/70 bg-background/85 px-4 backdrop-blur-md sm:px-8">
            <div className="flex items-center gap-3">
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={() => setMobileOpen(true)}
                className="lg:hidden"
                aria-label="Buka menu"
              >
                <Menu className="h-5 w-5" />
              </Button>
              <span className="font-serif text-lg font-semibold text-kt-text-primary">
                {kosName}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <Badge variant="default" className="hidden sm:inline-flex">
                {USER_ROLE_LABEL[user.role]}
              </Badge>
              <ThemeToggle />
            </div>
          </header>

          <main className="flex-1 p-4 sm:p-8">{children}</main>
        </div>
      </div>
    </div>
  );
}
