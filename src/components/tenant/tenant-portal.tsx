"use client";

import * as React from "react";
import type {
  HandoverStatus,
  HandoverType,
  InvoiceStatus,
  TicketCategory,
  TicketStatus,
} from "@prisma/client";
import {
  Check,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  FileText,
  Upload,
  Wrench,
} from "lucide-react";
import {
  approveHandoverByTenantAction,
  submitPaymentProofAction,
  submitTenantTicketAction,
} from "@/app/t/[token]/actions";
import { KosTrackLogo } from "@/components/kostrack-logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  HANDOVER_STATUS_LABEL,
  HANDOVER_TYPE_LABEL,
  INVOICE_STATUS_LABEL,
  TICKET_CATEGORY_LABEL,
  TICKET_STATUS_LABEL,
} from "@/lib/constants";
import { cn, formatRupiah } from "@/lib/utils";

export interface TenantPortalProps {
  token: string;
  kosName: string;
  bankInfo: {
    bankName: string;
    bankAccountNumber: string;
    bankAccountHolder: string;
  };
  tenantName: string;
  roomCode: string;
  invoices: Array<{
    id: string;
    invoiceNumber: string;
    periodMonth: number;
    periodYear: number;
    dueDate: string;
    totalAmount: number;
    lateFee: number;
    status: InvoiceStatus;
  }>;
  tickets: Array<{
    id: string;
    title: string;
    category: TicketCategory;
    status: TicketStatus;
    createdAt: string;
    resolutionNotes: string | null;
  }>;
  handovers: Array<{
    id: string;
    type: HandoverType;
    status: HandoverStatus;
    depositInitial: number;
    depositDeduction: number;
    depositRefunded: number;
    handoverDate: string;
  }>;
}

const MONTH_NAMES = [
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

/**
 * Antarmuka portal penghuni mobile-first tanpa login.
 */
export function TenantPortal(props: TenantPortalProps) {
  const [tab, setTab] = React.useState<"invoices" | "tickets" | "handover">(
    "invoices"
  );
  const [copiedRek, setCopiedRek] = React.useState(false);
  const [feedback, setFeedback] = React.useState<{
    ok: boolean;
    message: string;
  } | null>(null);
  const [submitting, setSubmitting] = React.useState(false);

  async function copyAccount() {
    await navigator.clipboard.writeText(props.bankInfo.bankAccountNumber);
    setCopiedRek(true);
    setTimeout(() => setCopiedRek(false), 2000);
  }

  async function handleUploadPayment(
    invoiceId: string,
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    const fd = new FormData(e.currentTarget);
    fd.set("invoiceId", invoiceId);
    const res = await submitPaymentProofAction(props.token, fd);
    setSubmitting(false);
    setFeedback(res);
  }

  async function handleTicketSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    const form = e.currentTarget;
    const fd = new FormData(form);
    const res = await submitTenantTicketAction(props.token, fd);
    setSubmitting(false);
    setFeedback(res);
    if (res.ok) form.reset();
  }

  async function handleApproveHandover(handoverId: string) {
    setSubmitting(true);
    const res = await approveHandoverByTenantAction(
      props.token,
      handoverId,
      "Disetujui oleh penghuni."
    );
    setSubmitting(false);
    setFeedback(res);
  }

  return (
    <div className="min-h-screen bg-background pb-14">
      {/* Header Mobile-First */}
      <header className="sticky top-0 z-30 border-b border-border/70 bg-kt-surface/90 px-4 py-3 backdrop-blur-md">
        <div className="mx-auto flex max-w-xl items-center justify-between">
          <KosTrackLogo />
          <ThemeToggle />
        </div>
      </header>

      <main className="mx-auto max-w-xl space-y-5 px-4 pt-6">
        {/* Kartu Identitas Kamar */}
        <div className="rounded-card-lg bg-kt-primary p-6 text-white shadow-soft dark:bg-kt-primary-dark">
          <p className="text-xs font-semibold uppercase tracking-wider text-kt-primary-light">
            {props.kosName}
          </p>
          <h1 className="mt-1 font-heading text-2xl font-extrabold">
            Halo, {props.tenantName}
          </h1>
          <p className="mt-0.5 text-sm text-white/85">
            Kamar <strong className="font-bold">{props.roomCode}</strong> •
            Portal Penghuni
          </p>
        </div>

        {/* Tab Navigasi Pil */}
        <div className="grid grid-cols-3 gap-1.5 rounded-full border border-border bg-kt-surface p-1.5 shadow-sm">
          <button
            type="button"
            onClick={() => {
              setTab("invoices");
              setFeedback(null);
            }}
            className={cn(
              "flex items-center justify-center gap-1.5 rounded-full py-2 text-xs font-bold transition-all",
              tab === "invoices"
                ? "bg-kt-primary text-white dark:text-kt-primary-dark"
                : "text-kt-text-secondary"
            )}
          >
            <FileText className="h-3.5 w-3.5" />
            Tagihan
          </button>
          <button
            type="button"
            onClick={() => {
              setTab("tickets");
              setFeedback(null);
            }}
            className={cn(
              "flex items-center justify-center gap-1.5 rounded-full py-2 text-xs font-bold transition-all",
              tab === "tickets"
                ? "bg-kt-primary text-white dark:text-kt-primary-dark"
                : "text-kt-text-secondary"
            )}
          >
            <Wrench className="h-3.5 w-3.5" />
            Komplain
          </button>
          <button
            type="button"
            onClick={() => {
              setTab("handover");
              setFeedback(null);
            }}
            className={cn(
              "flex items-center justify-center gap-1.5 rounded-full py-2 text-xs font-bold transition-all",
              tab === "handover"
                ? "bg-kt-primary text-white dark:text-kt-primary-dark"
                : "text-kt-text-secondary"
            )}
          >
            <ClipboardCheck className="h-3.5 w-3.5" />
            Serah Terima
          </button>
        </div>

        {feedback && (
          <div
            className={cn(
              "rounded-2xl border px-4 py-3 text-xs font-semibold",
              feedback.ok
                ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-200"
                : "border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200"
            )}
          >
            {feedback.message}
          </div>
        )}

        {/* TAB 1: TAGIHAN & UPLOAD BUKTI BAYAR */}
        {tab === "invoices" && (
          <div className="space-y-4">
            {/* Instruksi Transfer */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-bold text-kt-text-secondary">
                  Rekening Tujuan Transfer
                </CardTitle>
              </CardHeader>
              <CardContent className="flex items-center justify-between gap-3">
                <div>
                  <p className="font-heading text-base font-extrabold text-kt-text-primary">
                    {props.bankInfo.bankName} •{" "}
                    {props.bankInfo.bankAccountNumber}
                  </p>
                  <p className="text-xs text-kt-text-secondary">
                    a.n. {props.bankInfo.bankAccountHolder}
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={copyAccount}
                  className="gap-1.5"
                >
                  {copiedRek ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-kt-success" />
                      Disalin
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Salin
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>

            {props.invoices.map((inv) => (
              <Card key={inv.id} className="space-y-4 p-5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-mono text-xs font-bold text-kt-primary">
                      {inv.invoiceNumber}
                    </p>
                    <p className="mt-0.5 font-heading text-lg font-extrabold text-kt-text-primary">
                      {MONTH_NAMES[inv.periodMonth - 1]} {inv.periodYear}
                    </p>
                    <p className="text-xs text-kt-text-secondary">
                      Jatuh tempo{" "}
                      {new Date(inv.dueDate).toLocaleDateString("id-ID", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </p>
                  </div>
                  <Badge
                    variant={
                      inv.status === "PAID"
                        ? "success"
                        : inv.status === "PENDING_VERIFICATION"
                        ? "warning"
                        : "danger"
                    }
                  >
                    {INVOICE_STATUS_LABEL[inv.status]}
                  </Badge>
                </div>

                <div className="rounded-2xl bg-background p-3.5">
                  <p className="text-xs text-kt-text-secondary">Total Tagihan</p>
                  <p className="font-heading text-2xl font-extrabold text-kt-text-primary">
                    {formatRupiah(inv.totalAmount)}
                  </p>
                  {inv.lateFee > 0 && (
                    <p className="mt-0.5 text-xs font-semibold text-kt-danger">
                      Termasuk denda keterlambatan {formatRupiah(inv.lateFee)}
                    </p>
                  )}
                </div>

                {inv.status === "UNPAID" && (
                  <form
                    onSubmit={(e) => handleUploadPayment(inv.id, e)}
                    className="space-y-3 border-t border-border/60 pt-3"
                  >
                    <div className="space-y-1.5">
                      <Label htmlFor={`proof-${inv.id}`}>
                        Unggah Bukti Transfer (JPG/PNG, maks 5MB)
                      </Label>
                      <Input
                        id={`proof-${inv.id}`}
                        name="proofFile"
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        required
                        className="h-auto py-2"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor={`note-${inv.id}`}>
                        Catatan Transfer (Opsional)
                      </Label>
                      <Input
                        id={`note-${inv.id}`}
                        name="transferNote"
                        placeholder="Misal: Transfer dari BCA a.n. Raka"
                      />
                    </div>
                    <Button
                      type="submit"
                      disabled={submitting}
                      className="w-full gap-2"
                    >
                      <Upload className="h-4 w-4" />
                      {submitting ? "Mengunggah..." : "Kirim Bukti Bayar"}
                    </Button>
                  </form>
                )}
              </Card>
            ))}
          </div>
        )}

        {/* TAB 2: LAPOR KOMPLAIN */}
        {tab === "tickets" && (
          <div className="space-y-5">
            <Card className="p-5">
              <h2 className="font-heading text-lg font-extrabold text-kt-text-primary">
                Laporkan Kerusakan Kamar
              </h2>
              <form onSubmit={handleTicketSubmit} className="mt-4 space-y-3.5">
                <div className="space-y-1.5">
                  <Label htmlFor="tk-title">Judul Keluhan</Label>
                  <Input
                    id="tk-title"
                    name="title"
                    required
                    placeholder="Contoh: Keran kamar mandi bocor"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="tk-cat">Kategori</Label>
                  <select
                    id="tk-cat"
                    name="category"
                    className="flex h-11 w-full rounded-2xl border border-input bg-kt-surface px-4 text-sm"
                  >
                    {Object.entries(TICKET_CATEGORY_LABEL).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="tk-desc">Detail Keluhan</Label>
                  <Textarea
                    id="tk-desc"
                    name="description"
                    required
                    rows={3}
                    placeholder="Jelaskan kondisi kerusakan..."
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="tk-photo">Foto Kerusakan (Opsional)</Label>
                  <Input
                    id="tk-photo"
                    name="photoFile"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="h-auto py-2"
                  />
                </div>
                <Button type="submit" disabled={submitting} className="w-full">
                  {submitting ? "Mengirim..." : "Kirim Laporan Komplain"}
                </Button>
              </form>
            </Card>

            <div className="space-y-3">
              <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-kt-text-secondary">
                Riwayat Komplain Kamar {props.roomCode}
              </h3>
              {props.tickets.length === 0 ? (
                <Card className="p-6 text-center text-xs text-kt-text-secondary">
                  Belum ada laporan kerusakan pada kamar ini.
                </Card>
              ) : (
                props.tickets.map((t) => (
                  <Card key={t.id} className="space-y-1.5 p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-heading text-sm font-bold text-kt-text-primary">
                        {t.title}
                      </span>
                      <Badge
                        variant={
                          t.status === "RESOLVED"
                            ? "success"
                            : t.status === "IN_PROGRESS"
                            ? "warning"
                            : "danger"
                        }
                      >
                        {TICKET_STATUS_LABEL[t.status]}
                      </Badge>
                    </div>
                    <p className="text-xs text-kt-text-secondary">
                      {TICKET_CATEGORY_LABEL[t.category]} •{" "}
                      {new Date(t.createdAt).toLocaleDateString("id-ID")}
                    </p>
                    {t.resolutionNotes && (
                      <p className="rounded-xl bg-muted/60 p-2.5 text-xs text-kt-text-primary">
                        Catatan teknisi: {t.resolutionNotes}
                      </p>
                    )}
                  </Card>
                ))
              )}
            </div>
          </div>
        )}

        {/* TAB 3: SERAH TERIMA */}
        {tab === "handover" && (
          <div className="space-y-3.5">
            {props.handovers.length === 0 ? (
              <Card className="p-6 text-center text-xs text-kt-text-secondary">
                Belum ada catatan serah terima kamar.
              </Card>
            ) : (
              props.handovers.map((h) => (
                <Card key={h.id} className="space-y-3 p-5">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="font-heading text-base font-extrabold text-kt-text-primary">
                        {HANDOVER_TYPE_LABEL[h.type]}
                      </p>
                      <p className="text-xs text-kt-text-secondary">
                        {new Date(h.handoverDate).toLocaleDateString("id-ID")}
                      </p>
                    </div>
                    <Badge
                      variant={
                        h.status === "APPROVED" ? "success" : "warning"
                      }
                    >
                      {HANDOVER_STATUS_LABEL[h.status]}
                    </Badge>
                  </div>

                  <div className="grid grid-cols-3 gap-2 rounded-2xl bg-background p-3 text-center text-xs">
                    <div>
                      <p className="text-kt-text-secondary">Deposit</p>
                      <p className="font-bold">
                        {formatRupiah(h.depositInitial)}
                      </p>
                    </div>
                    <div>
                      <p className="text-kt-text-secondary">Potongan</p>
                      <p className="font-bold text-kt-danger">
                        -{formatRupiah(h.depositDeduction)}
                      </p>
                    </div>
                    <div>
                      <p className="text-kt-text-secondary">Kembali</p>
                      <p className="font-bold text-kt-success">
                        {formatRupiah(h.depositRefunded)}
                      </p>
                    </div>
                  </div>

                  {h.status === "PENDING_APPROVAL" && (
                    <Button
                      type="button"
                      disabled={submitting}
                      onClick={() => handleApproveHandover(h.id)}
                      className="w-full gap-2"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      Setujui Kondisi & Perhitungan Deposit
                    </Button>
                  )}
                </Card>
              ))
            )}
          </div>
        )}
      </main>
    </div>
  );
}
