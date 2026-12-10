"use client";

import * as React from "react";
import type { RoomStatus } from "@prisma/client";
import {
  BedDouble,
  Edit3,
  Plus,
  Search,
  Trash2,
  UserCheck,
  X,
} from "lucide-react";
import {
  createRoomAction,
  deleteRoomAction,
  updateRoomAction,
} from "@/app/dashboard/kamar/actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ROOM_STATUS_LABEL } from "@/lib/constants";
import { cn, formatRupiah } from "@/lib/utils";

export interface RoomItemDTO {
  id: string;
  code: string;
  floor: number;
  monthlyPrice: number;
  facilities: string[];
  status: RoomStatus;
  description: string | null;
  activeTenantName: string | null;
}

interface RoomsManagerProps {
  rooms: RoomItemDTO[];
  canManage: boolean;
}

const STATUS_BADGE_VARIANT: Record<
  RoomStatus,
  "success" | "default" | "warning"
> = {
  AVAILABLE: "success",
  OCCUPIED: "default",
  MAINTENANCE: "warning",
};

/**
 * Komponen manajemen daftar & CRUD kamar kos.
 */
export function RoomsManager({ rooms, canManage }: RoomsManagerProps) {
  const [filter, setFilter] = React.useState<"ALL" | RoomStatus>("ALL");
  const [query, setQuery] = React.useState("");
  const [modalOpen, setModalOpen] = React.useState(false);
  const [editingRoom, setEditingRoom] = React.useState<RoomItemDTO | null>(null);
  const [feedback, setFeedback] = React.useState<{
    ok: boolean;
    message: string;
  } | null>(null);
  const [submitting, setSubmitting] = React.useState(false);

  // State form modal
  const [code, setCode] = React.useState("");
  const [floor, setFloor] = React.useState("1");
  const [monthlyPrice, setMonthlyPrice] = React.useState("1500000");
  const [facilitiesText, setFacilitiesText] = React.useState(
    "AC, Kamar Mandi Dalam, WiFi"
  );
  const [status, setStatus] = React.useState<RoomStatus>("AVAILABLE");
  const [description, setDescription] = React.useState("");

  function openCreateModal() {
    setEditingRoom(null);
    setCode("");
    setFloor("1");
    setMonthlyPrice("1500000");
    setFacilitiesText("AC, Kamar Mandi Dalam, WiFi");
    setStatus("AVAILABLE");
    setDescription("");
    setFeedback(null);
    setModalOpen(true);
  }

  function openEditModal(room: RoomItemDTO) {
    setEditingRoom(room);
    setCode(room.code);
    setFloor(String(room.floor));
    setMonthlyPrice(String(room.monthlyPrice));
    setFacilitiesText(room.facilities.join(", "));
    setStatus(room.status);
    setDescription(room.description ?? "");
    setFeedback(null);
    setModalOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);

    const payload = {
      code,
      floor: Number(floor),
      monthlyPrice: Number(monthlyPrice),
      facilitiesText,
      status,
      description,
    };

    const res = editingRoom
      ? await updateRoomAction(editingRoom.id, payload)
      : await createRoomAction(payload);

    setSubmitting(false);
    setFeedback(res);
    if (res.ok) {
      setModalOpen(false);
    }
  }

  async function handleDelete(room: RoomItemDTO) {
    if (!window.confirm(`Hapus kamar ${room.code}?`)) return;
    const res = await deleteRoomAction(room.id);
    setFeedback(res);
  }

  const filteredRooms = rooms.filter((r) => {
    const matchesStatus = filter === "ALL" || r.status === filter;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      r.code.toLowerCase().includes(q) ||
      r.facilities.some((f) => f.toLowerCase().includes(q)) ||
      (r.activeTenantName?.toLowerCase().includes(q) ?? false);
    return matchesStatus && matchesQuery;
  });

  return (
    <div className="space-y-6">
      {/* Header & Tombol Tambah */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-kt-text-primary">
            Manajemen Kamar
          </h1>
          <p className="mt-1 text-sm text-kt-text-secondary">
            Pantau ketersediaan kamar, tarif sewa bulanan, dan fasilitas tiap unit.
          </p>
        </div>
        {canManage && (
          <Button onClick={openCreateModal} className="gap-2 self-start">
            <Plus className="h-4 w-4" />
            Tambah Kamar
          </Button>
        )}
      </div>

      {feedback && !modalOpen && (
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
          {(["ALL", "AVAILABLE", "OCCUPIED", "MAINTENANCE"] as const).map(
            (st) => (
              <button
                key={st}
                type="button"
                onClick={() => setFilter(st)}
                className={cn(
                  "rounded-full px-4 py-2 text-xs font-semibold transition-all",
                  filter === st
                    ? "bg-kt-primary text-white shadow-sm dark:text-kt-primary-dark"
                    : "border border-border bg-kt-surface text-kt-text-secondary hover:text-kt-text-primary"
                )}
              >
                {st === "ALL" ? `Semua (${rooms.length})` : ROOM_STATUS_LABEL[st]}
              </button>
            )
          )}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-kt-text-secondary" />
          <Input
            placeholder="Cari kode kamar / fasilitas..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {/* Grid Daftar Kamar */}
      {filteredRooms.length === 0 ? (
        <Card className="p-10 text-center">
          <BedDouble className="mx-auto h-10 w-10 text-kt-text-secondary/50" />
          <p className="mt-3 font-heading text-base font-bold text-kt-text-primary">
            Tidak ada kamar yang sesuai filter
          </p>
          <p className="mt-1 text-sm text-kt-text-secondary">
            Ubah kata kunci pencarian atau tambahkan kamar baru.
          </p>
        </Card>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredRooms.map((room) => (
            <Card key={room.id} className="flex flex-col justify-between">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-xs font-semibold text-kt-text-secondary">
                      Lantai {room.floor}
                    </span>
                    <CardTitle className="text-2xl font-extrabold">
                      {room.code}
                    </CardTitle>
                  </div>
                  <Badge variant={STATUS_BADGE_VARIANT[room.status]}>
                    {ROOM_STATUS_LABEL[room.status]}
                  </Badge>
                </div>
                <p className="pt-1 font-heading text-lg font-bold text-kt-primary">
                  {formatRupiah(room.monthlyPrice)}
                  <span className="text-xs font-medium text-kt-text-secondary">
                    {" "}
                    / bulan
                  </span>
                </p>
              </CardHeader>

              <CardContent className="flex flex-1 flex-col justify-between space-y-4">
                <div className="space-y-3">
                  {room.activeTenantName && (
                    <div className="flex items-center gap-2 rounded-2xl bg-kt-primary-light/50 px-3 py-2 text-xs font-semibold text-kt-primary-dark dark:text-emerald-200">
                      <UserCheck className="h-4 w-4 shrink-0" />
                      <span>Dihuni oleh {room.activeTenantName}</span>
                    </div>
                  )}

                  <div className="flex flex-wrap gap-1.5">
                    {room.facilities.map((fac) => (
                      <span
                        key={fac}
                        className="rounded-full bg-muted px-2.5 py-1 text-[11px] font-medium text-kt-text-secondary"
                      >
                        {fac}
                      </span>
                    ))}
                  </div>

                  {room.description && (
                    <p className="text-xs leading-relaxed text-kt-text-secondary">
                      {room.description}
                    </p>
                  )}
                </div>

                {canManage && (
                  <div className="flex items-center justify-end gap-2 border-t border-border/60 pt-3">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => openEditModal(room)}
                      className="gap-1.5"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      Edit
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(room)}
                      className="gap-1.5 text-kt-danger hover:bg-rose-50 hover:text-kt-danger dark:hover:bg-rose-950/30"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Hapus
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Modal Tambah / Edit Kamar */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-card-lg border border-border bg-kt-surface p-6 shadow-soft-lg sm:p-7">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-xl font-extrabold text-kt-text-primary">
                {editingRoom ? `Edit Kamar ${editingRoom.code}` : "Tambah Kamar Baru"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-full p-1.5 text-kt-text-secondary hover:bg-muted"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-5 space-y-4">
              {feedback && !feedback.ok && (
                <div className="rounded-2xl bg-rose-50 p-3 text-xs font-medium text-rose-800 dark:bg-rose-950/40 dark:text-rose-200">
                  {feedback.message}
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="room-code">Kode Kamar</Label>
                  <Input
                    id="room-code"
                    required
                    placeholder="Contoh: A-104"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="room-floor">Lantai</Label>
                  <Input
                    id="room-floor"
                    type="number"
                    min={1}
                    max={20}
                    required
                    value={floor}
                    onChange={(e) => setFloor(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="room-price">Harga Sewa / Bulan (Rp)</Label>
                  <Input
                    id="room-price"
                    type="number"
                    min={100000}
                    step={50000}
                    required
                    value={monthlyPrice}
                    onChange={(e) => setMonthlyPrice(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="room-status">Status Kamar</Label>
                  <select
                    id="room-status"
                    value={status}
                    onChange={(e) => setStatus(e.target.value as RoomStatus)}
                    className="flex h-11 w-full rounded-2xl border border-input bg-kt-surface px-4 text-sm text-kt-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <option value="AVAILABLE">Kosong</option>
                    <option value="OCCUPIED">Terisi</option>
                    <option value="MAINTENANCE">Perbaikan</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="room-facilities">
                  Fasilitas (pisahkan dengan koma)
                </Label>
                <Input
                  id="room-facilities"
                  required
                  placeholder="AC, Kamar Mandi Dalam, WiFi, Lemari"
                  value={facilitiesText}
                  onChange={(e) => setFacilitiesText(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="room-desc">Catatan / Deskripsi</Label>
                <Textarea
                  id="room-desc"
                  rows={2}
                  placeholder="Keterangan tambahan kondisi kamar..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setModalOpen(false)}
                >
                  Batal
                </Button>
                <Button type="submit" disabled={submitting}>
                  {submitting ? "Menyimpan..." : "Simpan Kamar"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
