"use client";

import * as React from "react";
import type { TicketCategory, TicketStatus } from "@prisma/client";
import { ExternalLink, Search, Wrench } from "lucide-react";
import { updateTicketStatusAction } from "@/app/dashboard/komplain/actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { TICKET_CATEGORY_LABEL, TICKET_STATUS_LABEL } from "@/lib/constants";
import { cn } from "@/lib/utils";

export interface TicketRowDTO {
  id: string;
  roomCode: string;
  tenantName: string | null;
  title: string;
  description: string;
  category: TicketCategory;
  status: TicketStatus;
  photoUrl: string | null;
  resolutionNotes: string | null;
  createdAt: string;
}

const TICKET_BADGE: Record<TicketStatus, "danger" | "warning" | "success"> = {
  REPORTED: "danger",
  IN_PROGRESS: "warning",
  RESOLVED: "success",
};

/**
 * Komponen manajemen tiket komplain penghuni dan riwayat per kamar.
 */
export function TicketsManager({ tickets }: { tickets: TicketRowDTO[] }) {
  const [filter, setFilter] = React.useState<"ALL" | TicketStatus>("ALL");
  const [query, setQuery] = React.useState("");
  const [feedback, setFeedback] = React.useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  async function handleStatusChange(
    ticket: TicketRowDTO,
    nextStatus: TicketStatus
  ) {
    let notes: string | undefined;
    if (nextStatus === "RESOLVED") {
      notes =
        window.prompt("Catatan penyelesaian (opsional):") ??
        ticket.resolutionNotes ??
        undefined;
    }
    const res = await updateTicketStatusAction({
      ticketId: ticket.id,
      status: nextStatus,
      resolutionNotes: notes,
    });
    setFeedback(res);
  }

  const filtered = tickets.filter((t) => {
    const matchesStatus = filter === "ALL" || t.status === filter;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      t.roomCode.toLowerCase().includes(q) ||
      t.title.toLowerCase().includes(q) ||
      (t.tenantName?.toLowerCase().includes(q) ?? false);
    return matchesStatus && matchesQuery;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-semibold text-kt-text-primary">
          Tiket Komplain
        </h1>
        <p className="mt-1 text-sm text-kt-text-secondary">
          Pantau laporan kerusakan dari penghuni beserta foto dan riwayat
          penanganan per kamar.
        </p>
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

      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-wrap gap-2">
          {(["ALL", "REPORTED", "IN_PROGRESS", "RESOLVED"] as const).map(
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
                {st === "ALL"
                  ? `Semua (${tickets.length})`
                  : TICKET_STATUS_LABEL[st]}
              </button>
            )
          )}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-kt-text-secondary" />
          <Input
            placeholder="Cari kamar atau judul..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <Card className="p-10 text-center">
          <Wrench className="mx-auto h-10 w-10 text-kt-text-secondary/50" />
          <p className="mt-3 font-heading text-base font-bold text-kt-text-primary">
            Tidak ada tiket komplain pada filter ini
          </p>
        </Card>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {filtered.map((t) => (
            <Card key={t.id} className="flex flex-col justify-between p-5">
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="inline-flex rounded-full bg-kt-primary-light px-3 py-0.5 text-xs font-bold text-kt-primary-dark dark:text-emerald-200">
                      Kamar {t.roomCode} • {TICKET_CATEGORY_LABEL[t.category]}
                    </span>
                    <h2 className="mt-2 font-heading text-lg font-extrabold text-kt-text-primary">
                      {t.title}
                    </h2>
                  </div>
                  <Badge variant={TICKET_BADGE[t.status]}>
                    {TICKET_STATUS_LABEL[t.status]}
                  </Badge>
                </div>

                <p className="text-xs leading-relaxed text-kt-text-secondary">
                  {t.description}
                </p>

                <p className="text-[11px] text-kt-text-secondary">
                  Dilaporkan {new Date(t.createdAt).toLocaleDateString("id-ID")}
                  {t.tenantName ? ` oleh ${t.tenantName}` : ""}
                </p>

                {t.resolutionNotes && (
                  <div className="rounded-xl bg-muted/60 p-3 text-xs text-kt-text-primary">
                    <span className="font-bold">Catatan Penanganan:</span>{" "}
                    {t.resolutionNotes}
                  </div>
                )}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-3">
                {t.photoUrl ? (
                  <a
                    href={t.photoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-kt-primary hover:underline"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    Lihat Foto Kerusakan
                  </a>
                ) : (
                  <span className="text-xs text-kt-text-secondary">
                    Tanpa foto
                  </span>
                )}

                <div className="flex flex-wrap gap-2">
                  {t.status === "REPORTED" && (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => handleStatusChange(t, "IN_PROGRESS")}
                    >
                      Kerjakan
                    </Button>
                  )}
                  {t.status !== "RESOLVED" && (
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => handleStatusChange(t, "RESOLVED")}
                    >
                      Tandai Selesai
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
