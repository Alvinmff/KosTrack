"use client";

import * as React from "react";
import type { InvoiceStatus } from "@prisma/client";
import {
  Ban,
  Calculator,
  CheckCircle2,
  FileText,
  MessageCircle,
  Plus,
  Search,
} from "lucide-react";
import {
  generateInvoicesAction,
  markInvoicePaidManuallyAction,
  recalculateLateFeesAction,
  verifyPaymentAction,
  voidInvoiceAction,
} from "@/app/dashboard/tagihan/actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { buildWhatsAppBillingUrl } from "@/lib/billing";
import { INVOICE_STATUS_LABEL } from "@/lib/constants";
import { cn, formatRupiah } from "@/lib/utils";

export interface InvoiceRowDTO {
  id: string;
  invoiceNumber: string;
  periodMonth: number;
  periodYear: number;
  dueDate: string;
  baseAmount: number;
  lateFee: number;
  totalAmount: number;
  status: InvoiceStatus;
  paidAt: string | null;
  roomCode: string;
  tenantName: string;
  tenantPhone: string;
  activeToken: string | null;
  pendingPayment?: {
    id: string;
    proofUrl: string;
    transferNote: string | null;
  } | null;
}

interface InvoicesManagerProps {
  invoices: InvoiceRowDTO[];
  appUrl: string;
  canManage: boolean;
}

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

const INVOICE_BADGE: Record<
  InvoiceStatus,
  "danger" | "warning" | "success" | "outline"
> = {
  UNPAID: "danger",
  PENDING_VERIFICATION: "warning",
  PAID: "success",
  VOID: "outline",
};

function formatDateIndo(iso: string): string {
  return new Date(iso).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

/**
 * Komponen manajemen daftar tagihan bulanan, denda keterlambatan, dan tombol Tagih WA.
 */
export function InvoicesManager({
  invoices,
  appUrl,
  canManage,
}: InvoicesManagerProps) {
  const now = new Date();
  const [selectedMonth, setSelectedMonth] = React.useState(now.getMonth() + 1);
  const [selectedYear, setSelectedYear] = React.useState(now.getFullYear());
  const [statusFilter, setStatusFilter] = React.useState<"ALL" | InvoiceStatus>(
    "ALL"
  );
  const [query, setQuery] = React.useState("");
  const [loadingAction, setLoadingAction] = React.useState(false);
  const [feedback, setFeedback] = React.useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  async function handleGenerate() {
    setLoadingAction(true);
    setFeedback(null);
    const res = await generateInvoicesAction({
      periodMonth: selectedMonth,
      periodYear: selectedYear,
    });
    setLoadingAction(false);
    setFeedback(res);
  }

  async function handleRecalculateFees() {
    setLoadingAction(true);
    setFeedback(null);
    const res = await recalculateLateFeesAction();
    setLoadingAction(false);
    setFeedback(res);
  }

  async function handleManualPaid(inv: InvoiceRowDTO) {
    if (
      !window.confirm(
        `Tandai tagihan ${inv.invoiceNumber} (${inv.tenantName}) sebesar ${formatRupiah(
          inv.totalAmount
        )} sebagai Lunas?`
      )
    ) {
      return;
    }
    const res = await markInvoicePaidManuallyAction({
      invoiceId: inv.id,
      note: "Dikonfirmasi lunas oleh pengelola.",
    });
    setFeedback(res);
  }

  async function handleVoid(inv: InvoiceRowDTO) {
    if (!window.confirm(`Batalkan tagihan ${inv.invoiceNumber}?`)) return;
    const res = await voidInvoiceAction(inv.id);
    setFeedback(res);
  }

  async function handleVerify(
    paymentId: string,
    decision: "APPROVED" | "REJECTED"
  ) {
    let reason: string | undefined;
    if (decision === "REJECTED") {
      reason =
        window.prompt("Alasan penolakan bukti transfer:") ??
        "Bukti transfer tidak sesuai.";
    }
    const res = await verifyPaymentAction(paymentId, decision, reason);
    setFeedback(res);
  }

  const filtered = invoices.filter((inv) => {
    const matchesStatus = statusFilter === "ALL" || inv.status === statusFilter;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      inv.invoiceNumber.toLowerCase().includes(q) ||
      inv.roomCode.toLowerCase().includes(q) ||
      inv.tenantName.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  return (
    <div className="space-y-6">
      {/* Header & Aksi Otomatisasi Tagihan */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-kt-text-primary">
            Tagihan Bulanan
          </h1>
          <p className="mt-1 text-sm text-kt-text-secondary">
            Tagihan dibuat otomatis mengikuti tanggal masuk tiap penghuni,
            lengkap dengan denda keterlambatan dan tautan WhatsApp.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label="Pilih bulan"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(Number(e.target.value))}
            className="h-10 rounded-full border border-input bg-kt-surface px-4 text-xs font-semibold text-kt-text-primary"
          >
            {MONTH_NAMES_ID.map((name, idx) => (
              <option key={name} value={idx + 1}>
                {name}
              </option>
            ))}
          </select>

          <select
            aria-label="Pilih tahun"
            value={selectedYear}
            onChange={(e) => setSelectedYear(Number(e.target.value))}
            className="h-10 rounded-full border border-input bg-kt-surface px-4 text-xs font-semibold text-kt-text-primary"
          >
            {[now.getFullYear() - 1, now.getFullYear(), now.getFullYear() + 1].map(
              (yr) => (
                <option key={yr} value={yr}>
                  {yr}
                </option>
              )
            )}
          </select>

          {canManage && (
            <Button
              type="button"
              size="sm"
              disabled={loadingAction}
              onClick={handleGenerate}
              className="gap-1.5"
            >
              <Plus className="h-4 w-4" />
              Buat Tagihan Periode
            </Button>
          )}

          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={loadingAction}
            onClick={handleRecalculateFees}
            className="gap-1.5"
          >
            <Calculator className="h-4 w-4" />
            Hitung Ulang Denda
          </Button>
        </div>
      </div>

      {feedback && (
        <div
          className={cn(
            "rounded-2xl border px-4 py-3 text-sm font-medium",
            feedback.ok
              ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-200"
              : "border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-200"
          )}
        >
          {feedback.message}
        </div>
      )}

      {/* Filter Status & Pencarian */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-wrap gap-2">
          {(
            ["ALL", "UNPAID", "PENDING_VERIFICATION", "PAID", "VOID"] as const
          ).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={cn(
                "rounded-full px-4 py-2 text-xs font-semibold transition-all",
                statusFilter === st
                  ? "bg-kt-primary text-white shadow-sm dark:text-kt-primary-dark"
                  : "border border-border bg-kt-surface text-kt-text-secondary hover:text-kt-text-primary"
              )}
            >
              {st === "ALL"
                ? `Semua (${invoices.length})`
                : INVOICE_STATUS_LABEL[st]}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-kt-text-secondary" />
          <Input
            placeholder="Cari no. invoice, kamar, nama..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {/* Daftar Tagihan */}
      {filtered.length === 0 ? (
        <Card className="p-10 text-center">
          <FileText className="mx-auto h-10 w-10 text-kt-text-secondary/50" />
          <p className="mt-3 font-heading text-base font-bold text-kt-text-primary">
            Belum ada tagihan pada filter ini
          </p>
        </Card>
      ) : (
        <div className="space-y-3.5">
          {filtered.map((inv) => {
            const portalUrl = inv.activeToken
              ? `${appUrl}/t/${inv.activeToken}`
              : `${appUrl}/login`;
            const waUrl = buildWhatsAppBillingUrl({
              phone: inv.tenantPhone,
              tenantName: inv.tenantName,
              roomCode: inv.roomCode,
              periodLabel: `${MONTH_NAMES_ID[inv.periodMonth - 1]} ${inv.periodYear}`,
              totalAmountFormatted: formatRupiah(inv.totalAmount),
              dueDateFormatted: formatDateIndo(inv.dueDate),
              tenantPortalUrl: portalUrl,
            });

            return (
              <Card
                key={inv.id}
                className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-kt-primary">
                      {inv.invoiceNumber}
                    </span>
                    <Badge variant={INVOICE_BADGE[inv.status]}>
                      {INVOICE_STATUS_LABEL[inv.status]}
                    </Badge>
                  </div>

                  <p className="font-heading text-lg font-extrabold text-kt-text-primary">
                    {inv.roomCode} • {inv.tenantName}
                  </p>

                  <p className="text-xs text-kt-text-secondary">
                    Periode {MONTH_NAMES_ID[inv.periodMonth - 1]}{" "}
                    {inv.periodYear} • Jatuh tempo {formatDateIndo(inv.dueDate)}
                    {inv.lateFee > 0 && (
                      <span className="ml-2 font-semibold text-kt-danger">
                        (Termasuk denda {formatRupiah(inv.lateFee)})
                      </span>
                    )}
                  </p>
                </div>

                <div className="flex flex-col items-start gap-3 sm:items-end">
                  <p className="font-heading text-xl font-extrabold text-kt-text-primary">
                    {formatRupiah(inv.totalAmount)}
                  </p>

                  <div className="flex flex-wrap items-center gap-2">
                    {inv.status !== "PAID" && inv.status !== "VOID" && (
                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-9 items-center gap-1.5 rounded-full bg-kt-primary px-4 text-xs font-semibold text-white shadow-sm transition-opacity hover:opacity-90 dark:text-kt-primary-dark"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        Tagih via WA
                      </a>
                    )}

                    {canManage && inv.pendingPayment && (
                      <>
                        <a
                          href={inv.pendingPayment.proofUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex h-9 items-center rounded-full border border-border bg-kt-surface px-3.5 text-xs font-semibold text-kt-text-primary hover:bg-muted"
                        >
                          Lihat Bukti
                        </a>
                        <Button
                          type="button"
                          size="sm"
                          onClick={() =>
                            handleVerify(inv.pendingPayment!.id, "APPROVED")
                          }
                        >
                          Setujui
                        </Button>
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          onClick={() =>
                            handleVerify(inv.pendingPayment!.id, "REJECTED")
                          }
                        >
                          Tolak
                        </Button>
                      </>
                    )}

                    {canManage &&
                      inv.status === "UNPAID" && (
                        <>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => handleManualPaid(inv)}
                            className="gap-1.5 text-kt-success"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Tandai Lunas
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => handleVoid(inv)}
                            className="gap-1.5 text-kt-danger"
                          >
                            <Ban className="h-3.5 w-3.5" />
                            Batalkan
                          </Button>
                        </>
                      )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
