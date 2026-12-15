"use client";

import * as React from "react";
import {
  CalendarDays,
  CheckCircle2,
  DoorOpen,
  RotateCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";

type RoomStatus = "paid" | "waiting" | "vacant";

interface Room {
  id: string;
  floor: 1 | 2;
  occupant: string | null;
  status: RoomStatus;
  remainingDays: number;
}

const INITIAL_ROOMS: Room[] = [
  { id: "101", floor: 1, occupant: "Raka Pratama", status: "paid", remainingDays: 22 },
  { id: "102", floor: 1, occupant: "Nadia Kusuma", status: "paid", remainingDays: 167 },
  { id: "103", floor: 1, occupant: "Dimas Wijaya", status: "waiting", remainingDays: 8 },
  { id: "104", floor: 1, occupant: null, status: "vacant", remainingDays: 0 },
  { id: "105", floor: 1, occupant: "Sari Anjani", status: "paid", remainingDays: 74 },
  { id: "201", floor: 2, occupant: "Bima Putra", status: "waiting", remainingDays: 15 },
  { id: "202", floor: 2, occupant: "Intan Pertiwi", status: "paid", remainingDays: 112 },
  { id: "203", floor: 2, occupant: null, status: "vacant", remainingDays: 0 },
  { id: "204", floor: 2, occupant: "Fajar Nugroho", status: "paid", remainingDays: 6 },
  { id: "205", floor: 2, occupant: null, status: "vacant", remainingDays: 0 },
];

const SIMULATED_STATUSES: Record<string, RoomStatus> = {
  "101": "waiting",
  "102": "paid",
  "103": "paid",
  "104": "vacant",
  "105": "waiting",
  "201": "paid",
  "202": "waiting",
  "203": "vacant",
  "204": "paid",
  "205": "vacant",
};

const STATUS_LABELS: Record<RoomStatus, string> = {
  paid: "Lunas",
  waiting: "Menunggu bayar",
  vacant: "Kosong",
};

const STATUS_CLASSES: Record<RoomStatus, string> = {
  paid: "floor-room--paid",
  waiting: "floor-room--waiting",
  vacant: "floor-room--vacant",
};

export function FloorPlan() {
  const [simulationRun, setSimulationRun] = React.useState(0);
  const [revealedRooms, setRevealedRooms] = React.useState<Set<string>>(
    () => new Set()
  );
  const [isSimulating, setIsSimulating] = React.useState(false);
  const [selectedRoomId, setSelectedRoomId] = React.useState<string | null>(null);
  const [tooltip, setTooltip] = React.useState<{
    roomId: string;
    x: number;
    y: number;
  } | null>(null);
  const canvasRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (simulationRun === 0) return;

    setRevealedRooms(new Set());
    setIsSimulating(true);
    const timers = INITIAL_ROOMS.map((room, index) =>
      window.setTimeout(() => {
        setRevealedRooms((current) => new Set(current).add(room.id));
      }, index * 190)
    );
    const finishTimer = window.setTimeout(
      () => setIsSimulating(false),
      INITIAL_ROOMS.length * 190 + 150
    );

    return () => {
      timers.forEach(window.clearTimeout);
      window.clearTimeout(finishTimer);
    };
  }, [simulationRun]);

  const rooms = INITIAL_ROOMS.map((room) => ({
    ...room,
    status: revealedRooms.has(room.id)
      ? SIMULATED_STATUSES[room.id]
      : room.status,
  }));

  const showTooltip = (
    roomId: string,
    event: React.PointerEvent<SVGGElement> | React.FocusEvent<SVGGElement>
  ) => {
    const canvasBounds = canvasRef.current?.getBoundingClientRect();
    if (!canvasBounds) return;

    const roomBounds = event.currentTarget.getBoundingClientRect();
    const roomCenter = roomBounds.left - canvasBounds.left + roomBounds.width / 2;
    const x = Math.max(130, Math.min(canvasBounds.width - 130, roomCenter));
    const y = Math.max(120, roomBounds.top - canvasBounds.top - 8);
    setTooltip({ roomId, x, y });
  };

  const handleRoomKeyDown = (
    event: React.KeyboardEvent<SVGGElement>,
    roomId: string
  ) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    setSelectedRoomId(roomId);
  };

  const tooltipRoom = rooms.find((room) => room.id === tooltip?.roomId);
  const selectedRoom = rooms.find((room) => room.id === selectedRoomId);

  return (
    <section id="denah" className="bg-kt-cream py-20 sm:py-28">
      <div className="container">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-kt-surface px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-kt-primary dark:text-kt-primary-light">
            <DoorOpen className="h-4 w-4" />
            Denah interaktif
          </span>
          <h2 className="mt-5 font-heading text-3xl font-extrabold tracking-tight text-kt-text-primary sm:text-4xl">
            Lihat kondisi setiap kamar sekilas
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-kt-text-secondary sm:text-base">
            Arahkan kursor atau fokuskan kamar untuk melihat detail penghuni,
            status tagihan, dan sisa masa sewa.
          </p>
        </div>

        <div className="mx-auto mt-10 max-w-5xl rounded-[2rem] border border-border/70 bg-kt-surface p-4 shadow-soft-lg sm:mt-12 sm:p-7">
          <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2 text-sm font-bold text-kt-text-primary">
              <CalendarDays className="h-4 w-4 text-kt-primary" />
              Kos Harmoni
              <span className="rounded-full bg-muted px-2.5 py-1 text-[10px] font-semibold text-kt-text-secondary">
                Data contoh
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-semibold text-kt-text-secondary">
              <Legend color="paid" label="Lunas" />
              <Legend color="waiting" label="Menunggu bayar" />
              <Legend color="vacant" label="Kosong" />
            </div>
          </div>

          <div className="floor-plan-scroll rounded-2xl border border-border/70 bg-background p-2 sm:p-4">
            <div ref={canvasRef} className="floor-plan-canvas relative min-w-[790px]">
              <svg
                className="block h-auto w-full"
                viewBox="0 0 800 490"
                role="group"
                aria-label="Denah kamar Kos Harmoni, dua lantai"
              >
                <path
                  d="M56 52h720v177H56zM56 260h720v178H56z"
                  className="floor-plan-outline"
                />
                <path d="M56 242h720" className="floor-plan-corridor" />
                <text x="69" y="38" className="floor-label">
                  LANTAI 2
                </text>
                <text x="69" y="471" className="floor-label">
                  LANTAI 1
                </text>
                <text x="397" y="253" textAnchor="middle" className="floor-corridor-label">
                  KORIDOR
                </text>

                {rooms
                  .filter((room) => room.floor === 2)
                  .map((room, index) => (
                    <RoomShape
                      key={room.id}
                      room={room}
                      index={index}
                      y={70}
                      changed={revealedRooms.has(room.id)}
                      described={tooltip?.roomId === room.id}
                      onFocus={showTooltip}
                      onBlur={() => setTooltip(null)}
                      onPointerEnter={showTooltip}
                      onPointerLeave={() => setTooltip(null)}
                      onClick={() => setSelectedRoomId(room.id)}
                      onKeyDown={handleRoomKeyDown}
                    />
                  ))}

                {rooms
                  .filter((room) => room.floor === 1)
                  .map((room, index) => (
                    <RoomShape
                      key={room.id}
                      room={room}
                      index={index}
                      y={280}
                      changed={revealedRooms.has(room.id)}
                      described={tooltip?.roomId === room.id}
                      onFocus={showTooltip}
                      onBlur={() => setTooltip(null)}
                      onPointerEnter={showTooltip}
                      onPointerLeave={() => setTooltip(null)}
                      onClick={() => setSelectedRoomId(room.id)}
                      onKeyDown={handleRoomKeyDown}
                    />
                  ))}
              </svg>

              {tooltipRoom && (
                <div
                  id={`room-tooltip-${tooltipRoom.id}`}
                  role="tooltip"
                  className="floor-plan-tooltip"
                  style={{ left: tooltip?.x, top: tooltip?.y }}
                >
                  <p className="text-[10px] font-bold uppercase tracking-wider text-kt-text-secondary">
                    Kamar {tooltipRoom.id}
                  </p>
                  <p className="mt-1 text-sm font-bold text-kt-text-primary">
                    {tooltipRoom.occupant ?? "Belum ada penghuni"}
                  </p>
                  <div className="mt-2 flex items-center justify-between gap-4 text-xs">
                    <span className="font-semibold text-kt-primary">
                      {STATUS_LABELS[tooltipRoom.status]}
                    </span>
                    <span className="text-kt-text-secondary">
                      {tooltipRoom.occupant
                        ? `Sewa ${tooltipRoom.remainingDays} hari lagi`
                        : "Siap disewakan"}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs leading-relaxed text-kt-text-secondary">
              Geser denah ke samping pada layar kecil. Nama penghuni dan status
              merupakan data ilustrasi.
            </p>
            <Button
              type="button"
              onClick={() => {
                setTooltip(null);
                setSimulationRun((run) => run + 1);
              }}
              disabled={isSimulating}
              className="shrink-0 gap-2"
            >
              {isSimulating ? (
                <CalendarDays className="h-4 w-4 animate-pulse motion-reduce:animate-none" />
              ) : (
                <RotateCw className="h-4 w-4" />
              )}
              {isSimulating ? "Memproses hari tagihan…" : "Simulasikan hari tagihan"}
            </Button>
          </div>

          <div className="sr-only" aria-live="polite">
            {isSimulating
              ? "Simulasi hari tagihan sedang berjalan."
              : simulationRun > 0
                ? "Simulasi hari tagihan selesai. Status kamar telah diperbarui."
                : ""}
          </div>

          <div className="mt-5 flex min-h-12 items-center gap-3 rounded-2xl bg-muted/60 px-4 py-3">
            {selectedRoom ? (
              <>
                <CheckCircle2 className="h-5 w-5 shrink-0 text-kt-primary" />
                <p className="text-xs leading-relaxed text-kt-text-secondary">
                  Kamar{" "}
                  <strong className="text-kt-text-primary">{selectedRoom.id}</strong>
                  {" • "}
                  {selectedRoom.occupant ?? "Belum ada penghuni"}
                  {" • "}
                  <strong className="text-kt-text-primary">
                    {STATUS_LABELS[selectedRoom.status]}
                  </strong>
                </p>
              </>
            ) : (
              <>
                <DoorOpen className="h-5 w-5 shrink-0 text-kt-primary" />
                <p className="text-xs text-kt-text-secondary">
                  Pilih kamar untuk menyematkan ringkasan status di sini.
                </p>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function RoomShape({
  room,
  index,
  y,
  changed,
  described,
  onFocus,
  onBlur,
  onPointerEnter,
  onPointerLeave,
  onClick,
  onKeyDown,
}: {
  room: Room;
  index: number;
  y: number;
  changed: boolean;
  described: boolean;
  onFocus: (
    roomId: string,
    event: React.PointerEvent<SVGGElement> | React.FocusEvent<SVGGElement>
  ) => void;
  onBlur: () => void;
  onPointerEnter: (
    roomId: string,
    event: React.PointerEvent<SVGGElement>
  ) => void;
  onPointerLeave: () => void;
  onClick: () => void;
  onKeyDown: (
    event: React.KeyboardEvent<SVGGElement>,
    roomId: string
  ) => void;
}) {
  const x = 68 + index * 145;
  const roomName = room.occupant ?? "Belum ada penghuni";

  return (
    <g
      role="button"
      tabIndex={0}
      aria-label={`Lihat kamar ${room.id}, ${roomName}, ${STATUS_LABELS[room.status]}${room.occupant ? `, sisa sewa ${room.remainingDays} hari` : ""}`}
      aria-describedby={described ? `room-tooltip-${room.id}` : undefined}
      className={`floor-room ${STATUS_CLASSES[room.status]} ${changed ? "floor-room--changed" : ""}`}
      transform={`translate(${x} ${y})`}
      onFocus={(event) => onFocus(room.id, event)}
      onBlur={onBlur}
      onPointerEnter={(event) => onPointerEnter(room.id, event)}
      onPointerLeave={onPointerLeave}
      onClick={onClick}
      onKeyDown={(event) => onKeyDown(event, room.id)}
    >
      <rect
        className="floor-room-tile"
        width="122"
        height="137"
        rx="14"
        strokeWidth="2"
      />
      <rect
        className="floor-room-window"
        x="15"
        y="13"
        width="34"
        height="8"
        rx="4"
      />
      <circle className="floor-room-status-dot" cx="105" cy="21" r="5" />
      <text x="15" y="61" className="floor-room-id">
        {room.id}
      </text>
      <path d="M15 76h92" className="floor-room-divider" />
      <text x="15" y="99" className="floor-room-status">
        {STATUS_LABELS[room.status]}
      </text>
      <path d="M50 137v-15h22v15" className="floor-room-door" />
    </g>
  );
}

function Legend({ color, label }: { color: RoomStatus; label: string }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span className={`floor-plan-legend floor-plan-legend--${color}`} />
      {label}
    </span>
  );
}
