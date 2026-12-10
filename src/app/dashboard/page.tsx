import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  BedDouble,
  CalendarClock,
  CheckCircle2,
  Clock,
  FileText,
  MessageCircle,
  Wrench,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { buildWhatsAppBillingUrl } from "@/lib/billing";
import {
  INVOICE_STATUS_LABEL,
  TICKET_CATEGORY_LABEL,
  TICKET_STATUS_LABEL,
} from "@/lib/constants";
import { prisma } from "@/lib/prisma";
import { formatRupiah } from "@/lib/utils";

const MONTH_NAMES_ID = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

function formatShortDate(d: Date): string {
  return d.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default async function DashboardHomePage() {
  const now = new Date();
  const in5Days = new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000);
  const in30Days = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
  const appUrl =
    process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

  const [
    dueInvoices,
    pendingVerificationCount,
    expiringContracts,
    openTickets,
    availableRooms,
    totalRooms,
  ] = await Promise.all([
    prisma.invoice.findMany({
      where: {
        status: { in: ["UNPAID", "PENDING_VERIFICATION"] },
        dueDate: { lte: in5Days },
      },
      orderBy: { dueDate: "asc" },
      include: {
        contract: {
          include: {
            room: { select: { code: true } },
            tenant: { select: { fullName: true, phone: true } },
            tokens: {
              where: { revokedAt: null, expiresAt: { gt: now } },
              orderBy: { createdAt: "desc" },
              take: 1,
              select: { token: true },
            },
          },
        },
      },
    }),
    prisma.invoice.count({
      where: { status: "PENDING_VERIFICATION" },
    }),
    prisma.contract.findMany({
      where: {
        status: "ACTIVE",
        endDate: { lte: in30Days },
      },
      orderBy: { endDate: "asc" },
      include: {
        room: { select: { code: true } },
        tenant: { select: { fullName: true, phone: true } },
      },
    }),
    prisma.ticket.findMany({
      where: { status: { not: "RESOLVED" } },
      orderBy: { createdAt: "desc" },
      take: 8,
      include: {
        room: { select: { code: true } },
      },
    }),
    prisma.room.findMany({
      where: { status: "AVAILABLE" },
      orderBy: { code: "asc" },
    }),
    prisma.room.count(),
  ]);

  const totalDueNominal = dueInvoices.reduce(
    (acc: number, inv: (typeof dueInvoices)[number]) => acc + inv.totalAmount,
    0
  );

  const todayFormatted = now.toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="space-y-8">
      {/* Header Halaman Hari Ini */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-kt-primary">
            {todayFormatted}
          </p>
          <h1 className="mt-1 font-serif text-3xl font-semibold text-kt-text-primary sm:text-4xl">
            Hari Ini
          </h1>
          <p className="mt-1 text-sm text-kt-text-secondary">
            Daftar prioritas harian: tagihan jatuh tempo, kontrak hampir habis,
            komplain terbuka, dan kamar siap huni.
          </p>
        </div>

        <Link href="/dashboard/tagihan">
          <Button className="gap-2 self-start">
            <FileText className="h-4 w-4" />
            Kelola Tagihan
          </Button>
        </Link>
      </div>

      {/* 4 Kartu Ringkasan */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-bold uppercase tracking-wider text-kt-text-secondary">
              Tagihan Jatuh Tempo
            </CardTitle>
            <CalendarClock className="h-5 w-5 text-kt-accent" />
          </CardHeader>
          <CardContent>
            <p className="font-heading text-3xl font-extrabold text-kt-text-primary">
              {dueInvoices.length}
            </p>
            <p className="mt-1 text-xs font-semibold text-kt-accent">
              Total {formatRupiah(totalDueNominal)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-bold uppercase tracking-wider text-kt-text-secondary">
              Perlu Verifikasi Bayar
            </CardTitle>
            <Clock className="h-5 w-5 text-kt-warning" />
          </CardHeader>
          <CardContent>
            <p className="font-heading text-3xl font-extrabold text-kt-text-primary">
              {pendingVerificationCount}
            </p>
            <p className="mt-1 text-xs text-kt-text-secondary">
              Bukti transfer menunggu konfirmasi
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-bold uppercase tracking-wider text-kt-text-secondary">
              Komplain Aktif
            </CardTitle>
            <Wrench className="h-5 w-5 text-kt-danger" />
          </CardHeader>
          <CardContent>
            <p className="font-heading text-3xl font-extrabold text-kt-text-primary">
              {openTickets.length}
            </p>
            <p className="mt-1 text-xs text-kt-text-secondary">
              Belum selesai ditangani
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-bold uppercase tracking-wider text-kt-text-secondary">
              Kamar Kosong
            </CardTitle>
            <BedDouble className="h-5 w-5 text-kt-primary" />
          </CardHeader>
          <CardContent>
            <p className="font-heading text-3xl font-extrabold text-kt-text-primary">
              {availableRooms.length}{" "}
              <span className="text-sm font-medium text-kt-text-secondary">
                / {totalRooms}
              </span>
            </p>
            <p className="mt-1 text-xs text-kt-text-secondary">
              Siap dipromosikan & disewa
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Grid 2x2 Detail Prioritas Hari Ini */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* 1. Tagihan Jatuh Tempo & Terlambat */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-lg font-extrabold">
                Tagihan Jatuh Tempo
              </CardTitle>
              <p className="text-xs text-kt-text-secondary">
                Jatuh tempo dalam 5 hari ke depan atau sudah lewat
              </p>
            </div>
            <Link
              href="/dashboard/tagihan"
              className="inline-flex items-center gap-1 text-xs font-bold text-kt-primary hover:underline"
            >
              Semua <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {dueInvoices.length === 0 ? (
              <div className="flex items-center gap-2 rounded-2xl bg-emerald-50/70 p-4 text-xs font-medium text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-200">
                <CheckCircle2 className="h-4 w-4 text-kt-success" />
                Tidak ada tagihan jatuh tempo saat ini.
              </div>
            ) : (
              dueInvoices.map((inv: (typeof dueInvoices)[number]) => {
                const isOverdue = inv.dueDate < now && inv.status === "UNPAID";
                const token = inv.contract.tokens[0]?.token;
                const portalUrl = token
                  ? `${appUrl}/t/${token}`
                  : `${appUrl}/login`;
                const waUrl = buildWhatsAppBillingUrl({
                  phone: inv.contract.tenant.phone,
                  tenantName: inv.contract.tenant.fullName,
                  roomCode: inv.contract.room.code,
                  periodLabel: `${MONTH_NAMES_ID[inv.periodMonth - 1]} ${inv.periodYear}`,
                  totalAmountFormatted: formatRupiah(inv.totalAmount),
                  dueDateFormatted: formatShortDate(inv.dueDate),
                  tenantPortalUrl: portalUrl,
                });

                return (
                  <div
                    key={inv.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/70 bg-background p-3.5"
                  >
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="font-heading text-sm font-bold text-kt-text-primary">
                          {inv.contract.room.code} •{" "}
                          {inv.contract.tenant.fullName}
                        </span>
                        <Badge
                          variant={
                            inv.status === "PENDING_VERIFICATION"
                              ? "warning"
                              : isOverdue
                              ? "danger"
                              : "accent"
                          }
                        >
                          {isOverdue
                            ? "Terlambat"
                            : INVOICE_STATUS_LABEL[inv.status]}
                        </Badge>
                      </div>
                      <p className="text-xs text-kt-text-secondary">
                        {formatRupiah(inv.totalAmount)} • Jatuh tempo{" "}
                        {formatShortDate(inv.dueDate)}
                      </p>
                    </div>

                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full bg-kt-primary px-3.5 py-1.5 text-xs font-semibold text-white transition-opacity hover:opacity-90 dark:text-kt-primary-dark"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      Tagih WA
                    </a>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>

        {/* 2. Kontrak Hampir Habis */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-lg font-extrabold">
                Kontrak Hampir Habis
              </CardTitle>
              <p className="text-xs text-kt-text-secondary">
                Berakhir dalam 30 hari ke depan
              </p>
            </div>
            <Link
              href="/dashboard/penghuni"
              className="inline-flex items-center gap-1 text-xs font-bold text-kt-primary hover:underline"
            >
              Lihat Kontrak <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {expiringContracts.length === 0 ? (
              <div className="rounded-2xl bg-muted/60 p-4 text-xs text-kt-text-secondary">
                Tidak ada kontrak yang berakhir dalam 30 hari ke depan.
              </div>
            ) : (
              expiringContracts.map((c: (typeof expiringContracts)[number]) => {
                const daysLeft = Math.ceil(
                  (c.endDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
                );
                return (
                  <div
                    key={c.id}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-border/70 bg-background p-3.5"
                  >
                    <div>
                      <p className="font-heading text-sm font-bold text-kt-text-primary">
                        {c.room.code} • {c.tenant.fullName}
                      </p>
                      <p className="text-xs text-kt-text-secondary">
                        Berakhir {formatShortDate(c.endDate)}
                      </p>
                    </div>
                    <Badge variant={daysLeft <= 7 ? "danger" : "warning"}>
                      {daysLeft <= 0
                        ? "Sudah Berakhir"
                        : `${daysLeft} hari lagi`}
                    </Badge>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>

        {/* 3. Komplain Belum Ditangani */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-lg font-extrabold">
                Komplain Belum Ditangani
              </CardTitle>
              <p className="text-xs text-kt-text-secondary">
                Laporan kerusakan berstatus Dilaporkan atau Dikerjakan
              </p>
            </div>
            <Link
              href="/dashboard/komplain"
              className="inline-flex items-center gap-1 text-xs font-bold text-kt-primary hover:underline"
            >
              Semua <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {openTickets.length === 0 ? (
              <div className="flex items-center gap-2 rounded-2xl bg-emerald-50/70 p-4 text-xs font-medium text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-200">
                <CheckCircle2 className="h-4 w-4 text-kt-success" />
                Semua komplain penghuni telah selesai ditangani.
              </div>
            ) : (
              openTickets.map((t: (typeof openTickets)[number]) => (
                <div
                  key={t.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-border/70 bg-background p-3.5"
                >
                  <div className="flex items-start gap-2.5">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-kt-warning" />
                    <div>
                      <p className="font-heading text-sm font-bold text-kt-text-primary">
                        {t.room.code} • {t.title}
                      </p>
                      <p className="text-xs text-kt-text-secondary">
                        {TICKET_CATEGORY_LABEL[t.category]} •{" "}
                        {formatShortDate(t.createdAt)}
                      </p>
                    </div>
                  </div>
                  <Badge
                    variant={t.status === "REPORTED" ? "danger" : "warning"}
                  >
                    {TICKET_STATUS_LABEL[t.status]}
                  </Badge>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* 4. Kamar Kosong */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-lg font-extrabold">
                Kamar Kosong Siap Huni
              </CardTitle>
              <p className="text-xs text-kt-text-secondary">
                Unit yang tersedia untuk calon penghuni baru
              </p>
            </div>
            <Link
              href="/dashboard/kamar"
              className="inline-flex items-center gap-1 text-xs font-bold text-kt-primary hover:underline"
            >
              Kelola Kamar <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {availableRooms.length === 0 ? (
              <div className="rounded-2xl bg-muted/60 p-4 text-xs text-kt-text-secondary">
                Seluruh kamar saat ini terisi atau dalam perbaikan.
              </div>
            ) : (
              availableRooms.map((r: (typeof availableRooms)[number]) => (
                <div
                  key={r.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-border/70 bg-background p-3.5"
                >
                  <div>
                    <p className="font-heading text-sm font-bold text-kt-text-primary">
                      Kamar {r.code} (Lt. {r.floor})
                    </p>
                    <p className="text-xs text-kt-text-secondary">
                      {r.facilities.slice(0, 3).join(", ")}
                    </p>
                  </div>
                  <span className="font-heading text-sm font-bold text-kt-primary">
                    {formatRupiah(r.monthlyPrice)}
                  </span>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
