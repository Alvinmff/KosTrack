import { NextRequest, NextResponse } from "next/server";
import { requireDashboardUser } from "@/lib/auth-guard";
import { prisma } from "@/lib/prisma";

const CATEGORY_LABEL: Record<string, string> = {
  ROOM_RENT: "Sewa kamar",
  DEPOSIT: "Deposit",
  OTHER_INCOME: "Pemasukan lain",
  UTILITIES: "Listrik & air",
  SALARY: "Gaji",
  MAINTENANCE: "Pemeliharaan",
  SUPPLIES: "Perlengkapan",
  INTERNET: "Internet",
  CLEANING: "Kebersihan",
  TAX: "Pajak",
  INSURANCE: "Asuransi",
  DEPOSIT_REFUND: "Pengembalian deposit",
  OTHER_EXPENSE: "Pengeluaran lain",
};

function xml(value: string | number) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET(request: NextRequest) {
  await requireDashboardUser(["OWNER", "MANAGER"]);
  const params = request.nextUrl.searchParams;
  const month = Math.min(12, Math.max(1, Number(params.get("month") ?? 1)));
  const year = Math.min(2100, Math.max(2020, Number(params.get("year") ?? new Date().getFullYear())));
  const start = new Date(year, month - 1, 1);
  const end = new Date(year, month, 1);

  const [paidInvoices, transactions, outstandingInvoices, occupiedRooms, totalRooms] = await Promise.all([
    prisma.invoice.findMany({
      where: { status: "PAID", paidAt: { gte: start, lt: end } },
      include: { contract: { include: { room: { select: { code: true } }, tenant: { select: { fullName: true } } } } },
      orderBy: { paidAt: "desc" },
    }),
    prisma.financeTransaction.findMany({
      where: { transactionDate: { gte: start, lt: end } },
      orderBy: { transactionDate: "desc" },
    }),
    prisma.invoice.findMany({
      where: {
        status: { in: ["UNPAID", "PENDING_VERIFICATION"] },
        dueDate: { gte: start, lt: end },
      },
      select: { status: true, totalAmount: true },
    }),
    prisma.room.count({ where: { status: "OCCUPIED" } }),
    prisma.room.count(),
  ]);

  const rows: Array<[string, string, string, number, string]> = paidInvoices.map((invoice) => [
    (invoice.paidAt ?? invoice.dueDate).toISOString().slice(0, 10),
    "Pemasukan",
    `Sewa kamar ${invoice.contract.room.code} - ${invoice.contract.tenant.fullName}`,
    invoice.totalAmount,
    "ROOM_RENT",
  ]);

  for (const transaction of transactions) {
    rows.push([
      transaction.transactionDate.toISOString().slice(0, 10),
      transaction.type === "INCOME" ? "Pemasukan" : "Pengeluaran",
      transaction.description || CATEGORY_LABEL[transaction.category] || transaction.category,
      transaction.amount,
      transaction.category,
    ]);
  }

  const totalIncome = rows.filter((row) => row[1] === "Pemasukan").reduce((sum, row) => sum + row[3], 0);
  const totalExpense = rows.filter((row) => row[1] === "Pengeluaran").reduce((sum, row) => sum + row[3], 0);
  const profit = totalIncome - totalExpense;
  const outstandingAmount = outstandingInvoices.reduce((sum, invoice) => sum + invoice.totalAmount, 0);
  const unpaidCount = outstandingInvoices.filter((invoice) => invoice.status === "UNPAID").length;
  const pendingVerificationCount = outstandingInvoices.filter((invoice) => invoice.status === "PENDING_VERIFICATION").length;
  const occupancyRate = totalRooms === 0 ? 0 : (occupiedRooms / totalRooms) * 100;

  const tableRows = rows.map((row) => `<Row><Cell><Data ss:Type="String">${xml(row[0])}</Data></Cell><Cell><Data ss:Type="String">${xml(row[1])}</Data></Cell><Cell><Data ss:Type="String">${xml(row[2])}</Data></Cell><Cell><Data ss:Type="Number">${row[3]}</Data></Cell><Cell><Data ss:Type="String">${xml(CATEGORY_LABEL[row[4]] ?? row[4])}</Data></Cell></Row>`).join("");

  const xmlData = `<?xml version="1.0"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
 <Worksheet ss:Name="Keuangan ${month}-${year}"><Table>
  <Row><Cell><Data ss:Type="String">Tanggal</Data></Cell><Cell><Data ss:Type="String">Jenis</Data></Cell><Cell><Data ss:Type="String">Keterangan</Data></Cell><Cell><Data ss:Type="String">Jumlah</Data></Cell><Cell><Data ss:Type="String">Kategori</Data></Cell></Row>
  ${tableRows}
  <Row><Cell><Data ss:Type="String">Total Pemasukan</Data></Cell><Cell ss:Index="4"><Data ss:Type="Number">${totalIncome}</Data></Cell></Row>
  <Row><Cell><Data ss:Type="String">Total Pengeluaran</Data></Cell><Cell ss:Index="4"><Data ss:Type="Number">${totalExpense}</Data></Cell></Row>
  <Row><Cell><Data ss:Type="String">Untung Bersih</Data></Cell><Cell ss:Index="4"><Data ss:Type="Number">${profit}</Data></Cell></Row>
  <Row><Cell><Data ss:Type="String">Tagihan belum lunas (jatuh tempo periode ini)</Data></Cell><Cell ss:Index="4"><Data ss:Type="Number">${outstandingAmount}</Data></Cell><Cell ss:Index="5"><Data ss:Type="String">${outstandingInvoices.length} tagihan (${unpaidCount} belum dibayar, ${pendingVerificationCount} menunggu verifikasi)</Data></Cell></Row>
  <Row><Cell><Data ss:Type="String">Kamar terisi saat ini</Data></Cell><Cell ss:Index="4"><Data ss:Type="Number">${occupiedRooms}</Data></Cell><Cell ss:Index="5"><Data ss:Type="String">dari ${totalRooms} kamar</Data></Cell></Row>
  <Row><Cell><Data ss:Type="String">Okupansi saat ini</Data></Cell><Cell ss:Index="4"><Data ss:Type="Number">${occupancyRate.toFixed(1)}</Data></Cell><Cell ss:Index="5"><Data ss:Type="String">persen</Data></Cell></Row>
 </Table></Worksheet>
</Workbook>`;

  return new NextResponse(xmlData, {
    headers: {
      "Content-Type": "application/vnd.ms-excel;charset=utf-8",
      "Content-Disposition": `attachment; filename="laporan-keuangan-${year}-${String(month).padStart(2, "0")}.xls"`,
    },
  });
}
