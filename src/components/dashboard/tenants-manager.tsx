"use client";

import * as React from "react";
import type { ContractStatus } from "@prisma/client";
import {
  Check,
  Copy,
  Edit3,
  KeyRound,
  Plus,
  RefreshCw,
  Search,
  UserX,
  Users,
  X,
} from "lucide-react";
import {
  createTenantContractAction,
  endContractAction,
  regenerateTenantTokenAction,
  updateTenantAction,
} from "@/app/dashboard/penghuni/actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CONTRACT_STATUS_LABEL } from "@/lib/constants";
import { cn, formatRupiah } from "@/lib/utils";

export interface AvailableRoomOption {
  id: string;
  code: string;
  monthlyPrice: number;
}

export interface ContractRowDTO {
  id: string;
  status: ContractStatus;
  startDate: string;
  endDate: string;
  durationMonths: number;
  monthlyRent: number;
  depositAmount: number;
  billingDay: number;
  roomCode: string;
  activeToken: string | null;
  tenant: {
    id: string;
    fullName: string;
    phone: string;
    maskedNik: string;
    emergencyName: string | null;
    emergencyPhone: string | null;
    occupation: string | null;
    notes: string | null;
  };
}

interface TenantsManagerProps {
  contracts: ContractRowDTO[];
  availableRooms: AvailableRoomOption[];
  canManage: boolean;
}

const CONTRACT_BADGE: Record<
  ContractStatus,
  "success" | "outline" | "danger"
> = {
  ACTIVE: "success",
  ENDED: "outline",
  TERMINATED: "danger",
};

function formatDateIndo(iso: string): string {
  return new Date(iso).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

/**
 * Komponen manajemen penghuni, kontrak sewa, dan link token unik (NIK disensor).
 */
export function TenantsManager({
  contracts,
  availableRooms,
  canManage,
}: TenantsManagerProps) {
  const [statusFilter, setStatusFilter] = React.useState<"ALL" | ContractStatus>(
    "ACTIVE"
  );
  const [query, setQuery] = React.useState("");
  const [createOpen, setCreateOpen] = React.useState(false);
  const [editingTenant, setEditingTenant] =
    React.useState<ContractRowDTO["tenant"] | null>(null);
  const [copiedId, setCopiedId] = React.useState<string | null>(null);
  const [feedback, setFeedback] = React.useState<{
    ok: boolean;
    message: string;
  } | null>(null);
  const [submitting, setSubmitting] = React.useState(false);

  // State form tambah kontrak
  const [roomId, setRoomId] = React.useState(availableRooms[0]?.id ?? "");
  const [fullName, setFullName] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [nik, setNik] = React.useState("");
  const [emergencyName, setEmergencyName] = React.useState("");
  const [emergencyPhone, setEmergencyPhone] = React.useState("");
  const [occupation, setOccupation] = React.useState("");
  const [startDate, setStartDate] = React.useState(
    new Date().toISOString().slice(0, 10)
  );
  const [durationMonths, setDurationMonths] = React.useState("6");
  const [monthlyRent, setMonthlyRent] = React.useState(
    String(availableRooms[0]?.monthlyPrice ?? 1500000)
  );
  const [depositAmount, setDepositAmount] = React.useState("500000");
  const [notes, setNotes] = React.useState("");

  function handleRoomSelect(selectedId: string) {
    setRoomId(selectedId);
    const found = availableRooms.find((r) => r.id === selectedId);
    if (found) {
      setMonthlyRent(String(found.monthlyPrice));
    }
  }

  function openCreateModal() {
    setRoomId(availableRooms[0]?.id ?? "");
    setMonthlyRent(String(availableRooms[0]?.monthlyPrice ?? 1500000));
    setFullName("");
    setPhone("");
    setNik("");
    setEmergencyName("");
    setEmergencyPhone("");
    setOccupation("");
    setNotes("");
    setFeedback(null);
    setCreateOpen(true);
  }

  function openEditModal(tenant: ContractRowDTO["tenant"]) {
    setEditingTenant(tenant);
    setFullName(tenant.fullName);
    setPhone(tenant.phone);
    setEmergencyName(tenant.emergencyName ?? "");
    setEmergencyPhone(tenant.emergencyPhone ?? "");
    setOccupation(tenant.occupation ?? "");
    setNotes(tenant.notes ?? "");
    setFeedback(null);
  }

  async function handleCreateSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);

    const res = await createTenantContractAction({
      roomId,
      fullName,
      phone,
      nik,
      emergencyName,
      emergencyPhone,
      occupation,
      startDate,
      durationMonths: Number(durationMonths),
      monthlyRent: Number(monthlyRent),
      depositAmount: Number(depositAmount),
      notes,
    });

    setSubmitting(false);
    setFeedback(res);
    if (res.ok) setCreateOpen(false);
  }

  async function handleEditSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!editingTenant) return;
    setSubmitting(true);
    setFeedback(null);

    const res = await updateTenantAction(editingTenant.id, {
      fullName,
      phone,
      emergencyName,
      emergencyPhone,
      occupation,
      notes,
    });

    setSubmitting(false);
    setFeedback(res);
    if (res.ok) setEditingTenant(null);
  }

  async function handleEndContract(row: ContractRowDTO) {
    if (
      !window.confirm(
        `Akhiri kontrak ${row.tenant.fullName} di kamar ${row.roomCode}? Link akses penghuni akan dicabut dan kamar kembali Kosong.`
      )
    ) {
      return;
    }
    const res = await endContractAction(row.id);
    setFeedback(res);
  }

  async function handleRegenerateToken(row: ContractRowDTO) {
    if (
      !window.confirm(
        `Buat ulang link akses untuk ${row.tenant.fullName}? Link lama akan langsung tidak berlaku.`
      )
    ) {
      return;
    }
    const res = await regenerateTenantTokenAction(row.id);
    setFeedback(res);
  }

  async function handleCopyLink(row: ContractRowDTO) {
    if (!row.activeToken) return;
    const url = `${window.location.origin}/t/${row.activeToken}`;
    await navigator.clipboard.writeText(url);
    setCopiedId(row.id);
    setTimeout(() => setCopiedId(null), 2000);
  }

  const filtered = contracts.filter((c) => {
    const matchesStatus = statusFilter === "ALL" || c.status === statusFilter;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      c.tenant.fullName.toLowerCase().includes(q) ||
      c.roomCode.toLowerCase().includes(q) ||
      c.tenant.phone.includes(q);
    return matchesStatus && matchesQuery;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-kt-text-primary">
            Penghuni & Kontrak
          </h1>
          <p className="mt-1 text-sm text-kt-text-secondary">
            Kelola data penghuni, durasi sewa, deposit, dan token link unik tanpa
            login. NIK disensor otomatis demi privasi.
          </p>
        </div>

        {canManage && (
          <Button
            onClick={openCreateModal}
            disabled={availableRooms.length === 0}
            className="gap-2 self-start"
          >
            <Plus className="h-4 w-4" />
            {availableRooms.length === 0
              ? "Tidak Ada Kamar Kosong"
              : "Tambah Penghuni & Kontrak"}
          </Button>
        )}
      </div>

      {feedback && !createOpen && !editingTenant && (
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

      {/* Filter & Pencarian */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-wrap gap-2">
          {(["ACTIVE", "ENDED", "ALL"] as const).map((st) => (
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
              {st === "ALL" ? `Semua (${contracts.length})` : CONTRACT_STATUS_LABEL[st]}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-kt-text-secondary" />
          <Input
            placeholder="Cari nama, kamar, atau no. WA..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {/* Daftar Kontrak */}
      {filtered.length === 0 ? (
        <Card className="p-10 text-center">
          <Users className="mx-auto h-10 w-10 text-kt-text-secondary/50" />
          <p className="mt-3 font-heading text-base font-bold text-kt-text-primary">
            Belum ada data kontrak pada filter ini
          </p>
        </Card>
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {filtered.map((row) => (
            <Card key={row.id} className="flex flex-col justify-between">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="inline-flex items-center rounded-full bg-kt-primary-light px-3 py-0.5 text-xs font-bold text-kt-primary-dark dark:text-emerald-200">
                      Kamar {row.roomCode}
                    </span>
                    <CardTitle className="mt-2 text-xl font-extrabold">
                      {row.tenant.fullName}
                    </CardTitle>
                    <p className="text-xs text-kt-text-secondary">
                      WA: {row.tenant.phone} • NIK: {row.tenant.maskedNik}
                    </p>
                  </div>
                  <Badge variant={CONTRACT_BADGE[row.status]}>
                    {CONTRACT_STATUS_LABEL[row.status]}
                  </Badge>
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-3 rounded-2xl bg-background p-3.5 text-xs sm:grid-cols-3">
                  <div>
                    <p className="text-kt-text-secondary">Periode Kontrak</p>
                    <p className="mt-0.5 font-bold text-kt-text-primary">
                      {formatDateIndo(row.startDate)} –{" "}
                      {formatDateIndo(row.endDate)}
                    </p>
                  </div>
                  <div>
                    <p className="text-kt-text-secondary">Sewa / Bulan</p>
                    <p className="mt-0.5 font-bold text-kt-primary">
                      {formatRupiah(row.monthlyRent)} (Tgl {row.billingDay})
                    </p>
                  </div>
                  <div>
                    <p className="text-kt-text-secondary">Deposit</p>
                    <p className="mt-0.5 font-bold text-kt-text-primary">
                      {formatRupiah(row.depositAmount)}
                    </p>
                  </div>
                </div>

                {/* Link Unik Penghuni */}
                {row.status === "ACTIVE" && row.activeToken && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border/80 bg-kt-primary-light/25 px-3.5 py-2.5 text-xs">
                    <div className="flex min-w-0 items-center gap-2">
                      <KeyRound className="h-4 w-4 shrink-0 text-kt-primary" />
                      <span className="truncate font-mono text-[11px] text-kt-text-secondary">
                        /t/{row.activeToken.slice(0, 14)}...
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => handleCopyLink(row)}
                        className="h-8 gap-1 px-3 text-[11px]"
                      >
                        {copiedId === row.id ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-kt-success" />
                            Disalin
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            Salin Link
                          </>
                        )}
                      </Button>
                      {canManage && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRegenerateToken(row)}
                          title="Buat ulang & cabut token lama"
                          className="h-8 px-2.5 text-[11px]"
                        >
                          <RefreshCw className="h-3.5 w-3.5" />
                        </Button>
                      )}
                    </div>
                  </div>
                )}

                {canManage && (
                  <div className="flex flex-wrap justify-end gap-2 border-t border-border/60 pt-3">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => openEditModal(row.tenant)}
                      className="gap-1.5"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      Edit Penghuni
                    </Button>
                    {row.status === "ACTIVE" && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEndContract(row)}
                        className="gap-1.5 text-kt-danger hover:bg-rose-50 hover:text-kt-danger dark:hover:bg-rose-950/30"
                      >
                        <UserX className="h-3.5 w-3.5" />
                        Akhiri Kontrak
                      </Button>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Modal Tambah Penghuni & Kontrak Baru */}
      {createOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4 backdrop-blur-xs">
          <div className="my-8 w-full max-w-xl rounded-card-lg border border-border bg-kt-surface p-6 shadow-soft-lg sm:p-7">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-xl font-extrabold text-kt-text-primary">
                Tambah Penghuni & Kontrak Baru
              </h2>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="rounded-full p-1.5 text-kt-text-secondary hover:bg-muted"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="mt-5 space-y-4">
              {feedback && !feedback.ok && (
                <div className="rounded-2xl bg-rose-50 p-3 text-xs font-medium text-rose-800 dark:bg-rose-950/40 dark:text-rose-200">
                  {feedback.message}
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="ct-room">Pilih Kamar Kosong</Label>
                  <select
                    id="ct-room"
                    value={roomId}
                    onChange={(e) => handleRoomSelect(e.target.value)}
                    className="flex h-11 w-full rounded-2xl border border-input bg-kt-surface px-4 text-sm text-kt-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {availableRooms.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.code} — {formatRupiah(r.monthlyPrice)}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="ct-name">Nama Lengkap</Label>
                  <Input
                    id="ct-name"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="ct-phone">No. WhatsApp</Label>
                  <Input
                    id="ct-phone"
                    required
                    placeholder="081234567890"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="ct-nik">NIK (16 Digit)</Label>
                  <Input
                    id="ct-nik"
                    required
                    maxLength={16}
                    placeholder="3404xxxxxxxxxxxx"
                    value={nik}
                    onChange={(e) => setNik(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <Label htmlFor="ct-start">Tanggal Masuk</Label>
                  <Input
                    id="ct-start"
                    type="date"
                    required
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="ct-dur">Durasi (Bulan)</Label>
                  <Input
                    id="ct-dur"
                    type="number"
                    min={1}
                    max={60}
                    required
                    value={durationMonths}
                    onChange={(e) => setDurationMonths(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="ct-occ">Pekerjaan / Kampus</Label>
                  <Input
                    id="ct-occ"
                    placeholder="Mahasiswa / Karyawan"
                    value={occupation}
                    onChange={(e) => setOccupation(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="ct-rent">Sewa Bulanan (Rp)</Label>
                  <Input
                    id="ct-rent"
                    type="number"
                    min={100000}
                    required
                    value={monthlyRent}
                    onChange={(e) => setMonthlyRent(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="ct-dep">Deposit Awal (Rp)</Label>
                  <Input
                    id="ct-dep"
                    type="number"
                    min={0}
                    required
                    value={depositAmount}
                    onChange={(e) => setDepositAmount(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="ct-ename">Kontak Darurat (Opsional)</Label>
                  <Input
                    id="ct-ename"
                    placeholder="Nama keluarga"
                    value={emergencyName}
                    onChange={(e) => setEmergencyName(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="ct-ephone">No. Darurat (Opsional)</Label>
                  <Input
                    id="ct-ephone"
                    placeholder="08xxxxxxxxxx"
                    value={emergencyPhone}
                    onChange={(e) => setEmergencyPhone(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="ct-notes">Catatan</Label>
                <Textarea
                  id="ct-notes"
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setCreateOpen(false)}
                >
                  Batal
                </Button>
                <Button type="submit" disabled={submitting}>
                  {submitting ? "Menyimpan..." : "Simpan Kontrak"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Edit Penghuni */}
      {editingTenant && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-card-lg border border-border bg-kt-surface p-6 shadow-soft-lg">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-xl font-extrabold text-kt-text-primary">
                Edit Data Penghuni
              </h2>
              <button
                type="button"
                onClick={() => setEditingTenant(null)}
                className="rounded-full p-1.5 text-kt-text-secondary hover:bg-muted"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="mt-5 space-y-4">
              {feedback && !feedback.ok && (
                <div className="rounded-2xl bg-rose-50 p-3 text-xs font-medium text-rose-800">
                  {feedback.message}
                </div>
              )}

              <div className="space-y-1.5">
                <Label htmlFor="ed-name">Nama Lengkap</Label>
                <Input
                  id="ed-name"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="ed-phone">No. WhatsApp</Label>
                  <Input
                    id="ed-phone"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="ed-occ">Pekerjaan</Label>
                  <Input
                    id="ed-occ"
                    value={occupation}
                    onChange={(e) => setOccupation(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="ed-ename">Kontak Darurat</Label>
                  <Input
                    id="ed-ename"
                    value={emergencyName}
                    onChange={(e) => setEmergencyName(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="ed-ephone">No. Darurat</Label>
                  <Input
                    id="ed-ephone"
                    value={emergencyPhone}
                    onChange={(e) => setEmergencyPhone(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="ed-notes">Catatan</Label>
                <Textarea
                  id="ed-notes"
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setEditingTenant(null)}
                >
                  Batal
                </Button>
                <Button type="submit" disabled={submitting}>
                  {submitting ? "Menyimpan..." : "Simpan Perubahan"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
