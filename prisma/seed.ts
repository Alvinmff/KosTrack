import {
  ContractStatus,
  HandoverStatus,
  HandoverType,
  InvoiceStatus,
  ItemCondition,
  PrismaClient,
  RoomStatus,
  TicketCategory,
  TicketStatus,
  UserRole,
} from "@prisma/client";
import bcrypt from "bcryptjs";
import crypto from "crypto";

const prisma = new PrismaClient();

/**
 * Membuat token acak minimal 32 karakter (64 hex chars) untuk akses penghuni.
 */
function generateSecureToken(): string {
  return crypto.randomBytes(32).toString("hex");
}

async function main() {
  console.log("Memulai seed database KosTrack...");

  // 1. Pengaturan Kos Default
  await prisma.kosSetting.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      kosName: "KosTrack Harmoni",
      address: "Jl. Kaliurang KM 5,5 No. 18, Sleman, Yogyakarta",
      ownerPhone: "6281234567890",
      bankName: "BCA",
      bankAccountNumber: "8610459201",
      bankAccountHolder: "Budi Santoso",
      lateFeePerDay: 15000,
      gracePeriodDays: 3,
      whatsappTemplate:
        "Halo {nama}, ini pengingat tagihan sewa kamar {kamar} periode {periode} sebesar {nominal} (jatuh tempo {jatuh_tempo}). Silakan cek detail & unggah bukti bayar di sini: {link}",
    },
  });

  // 2. Pengguna (Pemilik & Pengelola/Staf)
  const ownerHash = await bcrypt.hash("OwnerKosTrack123!", 12);
  const staffHash = await bcrypt.hash("StaffKosTrack123!", 12);

  const owner = await prisma.user.upsert({
    where: { email: "pemilik@kostrack.id" },
    update: {},
    create: {
      name: "Budi Santoso",
      email: "pemilik@kostrack.id",
      passwordHash: ownerHash,
      role: UserRole.OWNER,
      isActive: true,
    },
  });

  const staff = await prisma.user.upsert({
    where: { email: "pengelola@kostrack.id" },
    update: {},
    create: {
      name: "Siti Aminah",
      email: "pengelola@kostrack.id",
      passwordHash: staffHash,
      role: UserRole.STAFF,
      isActive: true,
    },
  });

  // 3. Kamar (6 kamar dengan variasi status)
  const roomsData = [
    {
      code: "A-101",
      floor: 1,
      monthlyPrice: 1500000,
      facilities: ["AC", "Kamar Mandi Dalam", "WiFi", "Kasur Queen", "Lemari"],
      status: RoomStatus.OCCUPIED,
      description: "Kamar lantai 1 dekat taman depan, pencahayaan alami baik.",
    },
    {
      code: "A-102",
      floor: 1,
      monthlyPrice: 1500000,
      facilities: ["AC", "Kamar Mandi Dalam", "WiFi", "Meja Belajar"],
      status: RoomStatus.OCCUPIED,
      description: "Kamar lantai 1 menghadap koridor tenang.",
    },
    {
      code: "A-103",
      floor: 1,
      monthlyPrice: 1350000,
      facilities: ["Kipas Angin", "Kamar Mandi Dalam", "WiFi", "Lemari"],
      status: RoomStatus.AVAILABLE,
      description: "Kamar ekonomis siap huni di lantai 1.",
    },
    {
      code: "B-201",
      floor: 2,
      monthlyPrice: 1750000,
      facilities: ["AC", "Kamar Mandi Dalam", "Water Heater", "WiFi", "Balkon"],
      status: RoomStatus.OCCUPIED,
      description: "Kamar premium lantai 2 dengan balkon pribadi.",
    },
    {
      code: "B-202",
      floor: 2,
      monthlyPrice: 1650000,
      facilities: ["AC", "Kamar Mandi Dalam", "WiFi", "Meja Kerja"],
      status: RoomStatus.MAINTENANCE,
      description: "Sedang perbaikan cat ulang dan pengecekan AC.",
    },
    {
      code: "B-203",
      floor: 2,
      monthlyPrice: 1650000,
      facilities: ["AC", "Kamar Mandi Dalam", "WiFi", "Kasur Springbed"],
      status: RoomStatus.AVAILABLE,
      description: "Kamar lantai 2 bersih dan siap ditempati.",
    },
  ];

  const rooms: Record<string, { id: string; code: string; monthlyPrice: number }> = {};
  for (const r of roomsData) {
    const room = await prisma.room.upsert({
      where: { code: r.code },
      update: r,
      create: r,
    });
    rooms[r.code] = room;
  }

  // 4. Penghuni & Kontrak Aktif (jika belum ada kontrak)
  const existingContractsCount = await prisma.contract.count();
  if (existingContractsCount === 0) {
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth(); // 0-indexed

    const tenant1 = await prisma.tenant.create({
      data: {
        fullName: "Raka Pratama",
        phone: "6281311223344",
        nik: "3404121505990001",
        emergencyName: "Hendra Pratama",
        emergencyPhone: "6281299887766",
        occupation: "Mahasiswa S2",
        notes: "Membawa motor matic.",
      },
    });

    const tenant2 = await prisma.tenant.create({
      data: {
        fullName: "Nadia Kusuma",
        phone: "6285722334455",
        nik: "3374055208000003",
        emergencyName: "Ratna Kusuma",
        emergencyPhone: "6281122334400",
        occupation: "UI/UX Designer",
        notes: "Kerja WFH, butuh WiFi stabil.",
      },
    });

    const tenant3 = await prisma.tenant.create({
      data: {
        fullName: "Dimas Wijaya",
        phone: "6282133445566",
        nik: "3171031002980007",
        emergencyName: "Agus Wijaya",
        emergencyPhone: "6281677889900",
        occupation: "Software Engineer",
      },
    });

    // Kontrak 1: A-101 (masuk tgl 10, aktif)
    const start1 = new Date(currentYear, currentMonth - 3, 10);
    const end1 = new Date(currentYear, currentMonth + 3, 10);
    const contract1 = await prisma.contract.create({
      data: {
        roomId: rooms["A-101"].id,
        tenantId: tenant1.id,
        startDate: start1,
        durationMonths: 6,
        endDate: end1,
        monthlyRent: rooms["A-101"].monthlyPrice,
        depositAmount: 500000,
        billingDay: 10,
        status: ContractStatus.ACTIVE,
      },
    });

    // Kontrak 2: A-102 (hampir habis dalam 14 hari)
    const start2 = new Date(currentYear, currentMonth - 5, 25);
    const end2 = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);
    const contract2 = await prisma.contract.create({
      data: {
        roomId: rooms["A-102"].id,
        tenantId: tenant2.id,
        startDate: start2,
        durationMonths: 6,
        endDate: end2,
        monthlyRent: rooms["A-102"].monthlyPrice,
        depositAmount: 500000,
        billingDay: 25,
        status: ContractStatus.ACTIVE,
      },
    });

    // Kontrak 3: B-201 (aktif)
    const start3 = new Date(currentYear, currentMonth - 1, 5);
    const end3 = new Date(currentYear, currentMonth + 11, 5);
    const contract3 = await prisma.contract.create({
      data: {
        roomId: rooms["B-201"].id,
        tenantId: tenant3.id,
        startDate: start3,
        durationMonths: 12,
        endDate: end3,
        monthlyRent: rooms["B-201"].monthlyPrice,
        depositAmount: 750000,
        billingDay: 5,
        status: ContractStatus.ACTIVE,
      },
    });

    // 5. Token Akses Penghuni (tanpa login, acak >= 32 karakter)
    const tokenExpiry = new Date(now.getTime() + 180 * 24 * 60 * 60 * 1000);
    const token1 = await prisma.tenantToken.create({
      data: {
        token: generateSecureToken(),
        contractId: contract1.id,
        expiresAt: tokenExpiry,
      },
    });
    await prisma.tenantToken.create({
      data: {
        token: generateSecureToken(),
        contractId: contract2.id,
        expiresAt: tokenExpiry,
      },
    });
    await prisma.tenantToken.create({
      data: {
        token: generateSecureToken(),
        contractId: contract3.id,
        expiresAt: tokenExpiry,
      },
    });

    // 6. Tagihan Bulanan Contoh
    const monthNum = currentMonth + 1;
    await prisma.invoice.create({
      data: {
        invoiceNumber: `INV-${currentYear}${String(monthNum).padStart(2, "0")}-A101`,
        contractId: contract1.id,
        periodMonth: monthNum,
        periodYear: currentYear,
        dueDate: new Date(currentYear, currentMonth, 10),
        baseAmount: 1500000,
        lateFee: 0,
        totalAmount: 1500000,
        status: InvoiceStatus.UNPAID,
      },
    });

    const inv2 = await prisma.invoice.create({
      data: {
        invoiceNumber: `INV-${currentYear}${String(monthNum).padStart(2, "0")}-A102`,
        contractId: contract2.id,
        periodMonth: monthNum,
        periodYear: currentYear,
        dueDate: new Date(currentYear, currentMonth, 25),
        baseAmount: 1500000,
        lateFee: 0,
        totalAmount: 1500000,
        status: InvoiceStatus.PAID,
        paidAt: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000),
      },
    });

    await prisma.invoice.create({
      data: {
        invoiceNumber: `INV-${currentYear}${String(monthNum).padStart(2, "0")}-B201`,
        contractId: contract3.id,
        periodMonth: monthNum,
        periodYear: currentYear,
        dueDate: new Date(currentYear, currentMonth, 5),
        baseAmount: 1750000,
        lateFee: 30000,
        totalAmount: 1780000,
        status: InvoiceStatus.UNPAID,
        notes: "Termasuk denda keterlambatan 2 hari.",
      },
    });

    // 7. Tiket Komplain Contoh
    await prisma.ticket.create({
      data: {
        roomId: rooms["A-101"].id,
        contractId: contract1.id,
        title: "Keran wastafel menetes",
        description: "Keran kamar mandi terus menetes meski sudah ditutup rapat.",
        category: TicketCategory.PLUMBING,
        status: TicketStatus.REPORTED,
      },
    });

    await prisma.ticket.create({
      data: {
        roomId: rooms["B-202"].id,
        title: "AC kurang dingin & perlu cuci",
        description: "Unit AC di kamar B-202 perlu dibersihkan sebelum penghuni baru masuk.",
        category: TicketCategory.AC,
        status: TicketStatus.IN_PROGRESS,
        assignedToId: staff.id,
      },
    });

    // 8. Serah Terima Kamar (Check-In) Contoh
    await prisma.handoverChecklist.create({
      data: {
        contractId: contract1.id,
        roomId: rooms["A-101"].id,
        type: HandoverType.CHECK_IN,
        status: HandoverStatus.APPROVED,
        handoverDate: start1,
        depositInitial: 500000,
        depositDeduction: 0,
        depositRefunded: 0,
        tenantAgreedAt: start1,
        tenantAgreementNote: "Kondisi kamar bersih dan seluruh fasilitas berfungsi baik.",
        createdById: owner.id,
        items: {
          create: [
            { areaName: "Dinding & Cat", condition: ItemCondition.GOOD, deductionAmount: 0 },
            { areaName: "Unit AC & Remote", condition: ItemCondition.GOOD, deductionAmount: 0 },
            { areaName: "Kamar Mandi & Keran", condition: ItemCondition.GOOD, deductionAmount: 0 },
            { areaName: "Kunci Kamar & Gembok", condition: ItemCondition.GOOD, deductionAmount: 0 },
          ],
        },
      },
    });

    // 9. Audit Log Contoh
    await prisma.auditLog.create({
      data: {
        actorId: owner.id,
        actorName: owner.name,
        actorRole: owner.role,
        entityType: "Invoice",
        entityId: inv2.id,
        action: "VERIFY_PAYMENT",
        previousValue: { status: "PENDING_VERIFICATION" },
        newValue: { status: "PAID" },
        reason: "Pembayaran transfer BCA telah diverifikasi.",
      },
    });

    console.log(`Contoh link penghuni A-101: /t/${token1.token}`);
  }

  console.log("Seed database KosTrack selesai!");
}

main()
  .catch((e) => {
    console.error("Gagal menjalankan seed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
