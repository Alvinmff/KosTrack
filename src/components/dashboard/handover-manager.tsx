"use client";

import * as React from "react";
import type { HandoverStatus, HandoverType, ItemCondition } from "@prisma/client";
import { CheckCircle2, ClipboardCheck, ExternalLink, Plus, X } from "lucide-react";
import {
  approveHandoverByOwnerAction,
  createHandoverAction,
} from "@/app/dashboard/serah-terima/actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  HANDOVER_STATUS_LABEL,
  HANDOVER_TYPE_LABEL,
  ITEM_CONDITION_LABEL,
} from "@/lib/constants";
import { cn, formatRupiah } from "@/lib/utils";

export interface HandoverRowDTO {
  id: string;
  type: HandoverType;
  status: HandoverStatus;
  handoverDate: string;
  roomCode: string;
  tenantName: string;
  depositInitial: number;
  depositDeduction: number;
  depositRefunded: number;
  tenantAgreedAt: string | null;
  items: Array<{
    id: string;
    areaName: string;
    condition: ItemCondition;
    deductionAmount: number;
  }>;
  photos: Array<{ id: string; photoUrl: string }>;
}

export interface ContractOptionDTO {
  id: string;
  label: string;
  depositAmount: number;
}

/**
 * Komponen manajemen serah terima kamar digital (check-in / check-out) & deposit.
 */
export function HandoverManager({
  handovers,
  contracts,
}: {
  handovers: HandoverRowDTO[];
  contracts: ContractOptionDTO[];
}) {
  const [modalOpen, setModalOpen] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [feedback, setFeedback] = React.useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  const [contractId, setContractId] = React.useState(contracts[0]?.id ?? "");
  const [type, setType] = React.useState<HandoverType>("CHECK_OUT");
  const [items, setItems] = React.useState<
    Array<{ areaName: string; condition: ItemCondition; deductionAmount: number }>
  >([
    { areaName: "Dinding & Cat", condition: "GOOD", deductionAmount: 0 },
    { areaName: "Unit AC & Remote", condition: "GOOD", deductionAmount: 0 },
    { areaName: "Kamar Mandi & Keran", condition: "GOOD", deductionAmount: 0 },
  ]);

  function updateItem(
    idx: number,
    patch: Partial<{
      areaName: string;
      condition: ItemCondition;
      deductionAmount: number;
    }>
  ) {
    setItems((prev) =>
      prev.map((it, i) => (i === idx ? { ...it, ...patch } : it))
    );
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    const fd = new FormData(e.currentTarget);
    fd.set("itemsJson", JSON.stringify(items));
    const res = await createHandoverAction(fd);
    setSubmitting(false);
    setFeedback(res);
    if (res.ok) setModalOpen(false);
  }

  async function handleApprove(id: string) {
    const res = await approveHandoverByOwnerAction(id);
    setFeedback(res);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-kt-text-primary">
            Serah Terima Kamar
          </h1>
          <p className="mt-1 text-sm text-kt-text-secondary">
            Checklist kondisi kamar masuk & keluar beserta foto dan perhitungan
            potongan deposit.
          </p>
        </div>

        <Button
          onClick={() => setModalOpen(true)}
          disabled={contracts.length === 0}
          className="gap-2 self-start"
        >
          <Plus className="h-4 w-4" />
          Buat Checklist Serah Terima
        </Button>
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

      {handovers.length === 0 ? (
        <Card className="p-10 text-center">
          <ClipboardCheck className="mx-auto h-10 w-10 text-kt-text-secondary/50" />
          <p className="mt-3 font-heading text-base font-bold text-kt-text-primary">
            Belum ada catatan serah terima
          </p>
        </Card>
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {handovers.map((h) => (
            <Card key={h.id} className="space-y-4 p-5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="inline-flex rounded-full bg-kt-primary-light px-3 py-0.5 text-xs font-bold text-kt-primary-dark dark:text-emerald-200">
                    {HANDOVER_TYPE_LABEL[h.type]}
                  </span>
                  <h2 className="mt-2 font-heading text-lg font-extrabold text-kt-text-primary">
                    {h.roomCode} • {h.tenantName}
                  </h2>
                  <p className="text-xs text-kt-text-secondary">
                    {new Date(h.handoverDate).toLocaleDateString("id-ID")}
                  </p>
                </div>
                <Badge
                  variant={h.status === "APPROVED" ? "success" : "warning"}
                >
                  {HANDOVER_STATUS_LABEL[h.status]}
                </Badge>
              </div>

              <div className="space-y-1.5 text-xs">
                {h.items.map((it) => (
                  <div
                    key={it.id}
                    className="flex items-center justify-between rounded-xl bg-background px-3 py-2"
                  >
                    <span className="font-medium text-kt-text-primary">
                      {it.areaName}
                    </span>
                    <div className="flex items-center gap-2">
                      <Badge
                        variant={
                          it.condition === "GOOD"
                            ? "success"
                            : it.condition === "FAIR"
                            ? "warning"
                            : "danger"
                        }
                      >
                        {ITEM_CONDITION_LABEL[it.condition]}
                      </Badge>
                      {it.deductionAmount > 0 && (
                        <span className="font-bold text-kt-danger">
                          -{formatRupiah(it.deductionAmount)}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-3 gap-2 rounded-2xl bg-kt-primary-light/35 p-3 text-center text-xs">
                <div>
                  <p className="text-kt-text-secondary">Deposit Awal</p>
                  <p className="font-bold">{formatRupiah(h.depositInitial)}</p>
                </div>
                <div>
                  <p className="text-kt-text-secondary">Potongan</p>
                  <p className="font-bold text-kt-danger">
                    -{formatRupiah(h.depositDeduction)}
                  </p>
                </div>
                <div>
                  <p className="text-kt-text-secondary">Dikembalikan</p>
                  <p className="font-bold text-kt-success">
                    {formatRupiah(h.depositRefunded)}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-3">
                {h.photos[0] ? (
                  <a
                    href={h.photos[0].photoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-kt-primary hover:underline"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    Lihat Foto Kondisi
                  </a>
                ) : (
                  <span className="text-xs text-kt-text-secondary">
                    Tanpa foto lampiran
                  </span>
                )}

                {h.status !== "APPROVED" && (
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => handleApprove(h.id)}
                    className="gap-1.5"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Selesaikan
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Modal Buat Serah Terima */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4 backdrop-blur-xs">
          <div className="my-8 w-full max-w-xl rounded-card-lg border border-border bg-kt-surface p-6 shadow-soft-lg">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-xl font-extrabold text-kt-text-primary">
                Buat Checklist Serah Terima
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-full p-1.5 text-kt-text-secondary hover:bg-muted"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="ho-contract">Kontrak / Kamar</Label>
                  <select
                    id="ho-contract"
                    name="contractId"
                    value={contractId}
                    onChange={(e) => setContractId(e.target.value)}
                    className="flex h-11 w-full rounded-2xl border border-input bg-kt-surface px-4 text-sm"
                  >
                    {contracts.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="ho-type">Jenis Serah Terima</Label>
                  <select
                    id="ho-type"
                    name="type"
                    value={type}
                    onChange={(e) => setType(e.target.value as HandoverType)}
                    className="flex h-11 w-full rounded-2xl border border-input bg-kt-surface px-4 text-sm"
                  >
                    <option value="CHECK_IN">Serah Terima Masuk</option>
                    <option value="CHECK_OUT">Serah Terima Keluar</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Item Kondisi Kamar & Potongan Deposit (Rp)</Label>
                {items.map((it, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-2">
                    <Input
                      className="col-span-5"
                      value={it.areaName}
                      onChange={(e) =>
                        updateItem(idx, { areaName: e.target.value })
                      }
                      placeholder="Area/Barang"
                    />
                    <select
                      value={it.condition}
                      onChange={(e) =>
                        updateItem(idx, {
                          condition: e.target.value as ItemCondition,
                        })
                      }
                      className="col-span-4 h-11 rounded-2xl border border-input bg-kt-surface px-3 text-xs"
                    >
                      <option value="GOOD">Baik</option>
                      <option value="FAIR">Cukup</option>
                      <option value="DAMAGED">Rusak</option>
                      <option value="MISSING">Hilang</option>
                    </select>
                    <Input
                      type="number"
                      min={0}
                      className="col-span-3"
                      value={it.deductionAmount}
                      onChange={(e) =>
                        updateItem(idx, {
                          deductionAmount: Number(e.target.value),
                        })
                      }
                    />
                  </div>
                ))}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="ho-photo">Foto Kondisi (Opsional)</Label>
                <Input
                  id="ho-photo"
                  name="photoFile"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="h-auto py-2"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="ho-notes">Catatan</Label>
                <Textarea id="ho-notes" name="notes" rows={2} />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setModalOpen(false)}
                >
                  Batal
                </Button>
                <Button type="submit" disabled={submitting}>
                  {submitting ? "Menyimpan..." : "Simpan & Kirim"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
