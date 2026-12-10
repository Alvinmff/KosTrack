import type {
  ContractStatus,
  HandoverStatus,
  HandoverType,
  InvoiceStatus,
  ItemCondition,
  PaymentStatus,
  RoomStatus,
  TicketCategory,
  TicketStatus,
  UserRole,
} from "@prisma/client";

export const ROOM_STATUS_LABEL: Record<RoomStatus, string> = {
  AVAILABLE: "Kosong",
  OCCUPIED: "Terisi",
  MAINTENANCE: "Perbaikan",
};

export const CONTRACT_STATUS_LABEL: Record<ContractStatus, string> = {
  ACTIVE: "Aktif",
  ENDED: "Selesai",
  TERMINATED: "Dihentikan",
};

export const INVOICE_STATUS_LABEL: Record<InvoiceStatus, string> = {
  UNPAID: "Belum Bayar",
  PENDING_VERIFICATION: "Menunggu Verifikasi",
  PAID: "Lunas",
  VOID: "Dibatalkan",
};

export const PAYMENT_STATUS_LABEL: Record<PaymentStatus, string> = {
  PENDING: "Menunggu Verifikasi",
  APPROVED: "Disetujui",
  REJECTED: "Ditolak",
};

export const TICKET_STATUS_LABEL: Record<TicketStatus, string> = {
  REPORTED: "Dilaporkan",
  IN_PROGRESS: "Dikerjakan",
  RESOLVED: "Selesai",
};

export const TICKET_CATEGORY_LABEL: Record<TicketCategory, string> = {
  PLUMBING: "Air & Pipa",
  ELECTRICAL: "Listrik",
  FURNITURE: "Perabotan",
  AC: "AC & Pendingin",
  CLEANING: "Kebersihan",
  OTHER: "Lainnya",
};

export const HANDOVER_TYPE_LABEL: Record<HandoverType, string> = {
  CHECK_IN: "Serah Terima Masuk",
  CHECK_OUT: "Serah Terima Keluar",
};

export const HANDOVER_STATUS_LABEL: Record<HandoverStatus, string> = {
  DRAFT: "Draf",
  PENDING_APPROVAL: "Menunggu Persetujuan Penghuni",
  APPROVED: "Disetujui",
};

export const ITEM_CONDITION_LABEL: Record<ItemCondition, string> = {
  GOOD: "Baik",
  FAIR: "Cukup / Wajar",
  DAMAGED: "Rusak",
  MISSING: "Hilang",
};

export const USER_ROLE_LABEL: Record<UserRole, string> = {
  OWNER: "Pemilik",
  MANAGER: "Pengelola",
  STAFF: "Staf",
};
