import { FinanceManager, type FinanceCategorySummary, type FinanceTransactionDTO, type RecurringExpenseDTO } from "@/components/dashboard/finance-manager";
import { requireDashboardUser, isManagerOrOwner } from "@/lib/auth-guard";
import { prisma } from "@/lib/prisma";

interface FinancePageProps {
  searchParams: Promise<{ month?: string; year?: string }>;
}

function monthRange(month: number, year: number) {
  return {
    start: new Date(year, month - 1, 1, 0, 0, 0, 0),
    end: new Date(year, month, 1, 0, 0, 0, 0),
  };
}

function previousMonth(month: number, year: number) {
  const date = new Date(year, month - 2, 1);
  return { month: date.getMonth() + 1, year: date.getFullYear() };
}

function sumByCategory(rows: Array<{ category: string; amount: number }>): FinanceCategorySummary[] {
  const totals = new Map<string, number>();
  for (const row of rows) totals.set(row.category, (totals.get(row.category) ?? 0) + row.amount);
  return Array.from(totals, ([category, amount]) => ({ category, amount })).sort((a, b) => b.amount - a.amount);
}

export default async function KeuanganPage({ searchParams }: FinancePageProps) {
  const user = await requireDashboardUser(["OWNER", "MANAGER"]);
  const params = await searchParams;
  const now = new Date();
  const month = Math.min(12, Math.max(1, Number(params.month) || now.getMonth() + 1));
  const year = Math.min(2100, Math.max(2020, Number(params.year) || now.getFullYear()));
  const { start, end } = monthRange(month, year);
  const previous = previousMonth(month, year);
  const previousRange = monthRange(previous.month, previous.year);

  const [
    paidInvoices,
    manualTransactions,
    previousPaidInvoices,
    previousManualTransactions,
    recurring,
    outstandingInvoices,
    occupiedRooms,
    totalRooms,
  ] = await Promise.all([
    prisma.invoice.findMany({
      where: { status: "PAID", paidAt: { gte: start, lt: end } },
      include: { contract: { include: { room: { select: { code: true } }, tenant: { select: { fullName: true } } } } },
      orderBy: { paidAt: "desc" },
    }),
    prisma.financeTransaction.findMany({
      where: { transactionDate: { gte: start, lt: end } },
      orderBy: [{ transactionDate: "desc" }, { createdAt: "desc" }],
    }),
    prisma.invoice.findMany({
      where: { status: "PAID", paidAt: { gte: previousRange.start, lt: previousRange.end } },
      select: { totalAmount: true },
    }),
    prisma.financeTransaction.findMany({
      where: { transactionDate: { gte: previousRange.start, lt: previousRange.end } },
      select: { type: true, amount: true },
    }),
    prisma.financeRecurringExpense.findMany({ orderBy: [{ active: "desc" }, { name: "asc" }] }),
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

  const invoiceIncome = paidInvoices.reduce((sum, invoice) => sum + invoice.totalAmount, 0);
  const manualIncome = manualTransactions.filter((row) => row.type === "INCOME").reduce((sum, row) => sum + row.amount, 0);
  const expenses = manualTransactions.filter((row) => row.type === "EXPENSE").reduce((sum, row) => sum + row.amount, 0);
  const totalIncome = invoiceIncome + manualIncome;
  const outstandingAmount = outstandingInvoices.reduce(
    (sum, invoice) => sum + invoice.totalAmount,
    0
  );
  const unpaidCount = outstandingInvoices.filter(
    (invoice) => invoice.status === "UNPAID"
  ).length;
  const pendingVerificationCount = outstandingInvoices.filter(
    (invoice) => invoice.status === "PENDING_VERIFICATION"
  ).length;

  const previousInvoiceIncome = previousPaidInvoices.reduce((sum, invoice) => sum + invoice.totalAmount, 0);
  const previousManualIncome = previousManualTransactions.filter((row) => row.type === "INCOME").reduce((sum, row) => sum + row.amount, 0);
  const previousExpenses = previousManualTransactions.filter((row) => row.type === "EXPENSE").reduce((sum, row) => sum + row.amount, 0);
  const previousIncome = previousInvoiceIncome + previousManualIncome;

  const incomeCategoryRows = [
    { category: "ROOM_RENT", amount: invoiceIncome },
    ...manualTransactions.filter((row) => row.type === "INCOME").map((row) => ({ category: row.category, amount: row.amount })),
  ].filter((row) => row.amount > 0);

  const incomeCategories = sumByCategory(incomeCategoryRows);
  const expenseCategories = sumByCategory(
    manualTransactions.filter((row) => row.type === "EXPENSE").map((row) => ({ category: row.category, amount: row.amount }))
  );

  const transactionDTOs: FinanceTransactionDTO[] = [
    ...paidInvoices.map((invoice) => ({
      id: `invoice-${invoice.id}`,
      type: "INCOME" as const,
      category: "ROOM_RENT" as const,
      amount: invoice.totalAmount,
      transactionDate: (invoice.paidAt ?? invoice.dueDate).toISOString(),
      description: `Pembayaran kamar ${invoice.contract.room.code} - ${invoice.contract.tenant.fullName}`,
      isFixedCost: false,
      source: "invoice" as const,
    })),
    ...manualTransactions.map((transaction) => ({
      id: transaction.id,
      type: transaction.type,
      category: transaction.category,
      amount: transaction.amount,
      transactionDate: transaction.transactionDate.toISOString(),
      description: transaction.description,
      isFixedCost: transaction.isFixedCost,
      source: "manual" as const,
    })),
  ].sort((a, b) => b.transactionDate.localeCompare(a.transactionDate));

  const recurringDTOs: RecurringExpenseDTO[] = recurring.map((item) => ({
    id: item.id,
    name: item.name,
    category: item.category,
    amount: item.amount,
    dayOfMonth: item.dayOfMonth,
    active: item.active,
    nextDueDate: item.nextDueDate.toISOString(),
  }));

  return (
    <FinanceManager
      month={month}
      year={year}
      previousMonth={previous.month}
      previousYear={previous.year}
      summary={{
        income: totalIncome,
        expenses,
        profit: totalIncome - expenses,
        previousIncome,
        previousExpenses,
        previousProfit: previousIncome - previousExpenses,
      }}
      outstanding={{
        amount: outstandingAmount,
        count: outstandingInvoices.length,
        unpaidCount,
        pendingVerificationCount,
      }}
      occupancy={{
        occupied: occupiedRooms,
        total: totalRooms,
      }}
      incomeCategories={incomeCategories}
      expenseCategories={expenseCategories}
      transactions={transactionDTOs}
      recurringExpenses={recurringDTOs}
      canManage={isManagerOrOwner(user.role)}
    />
  );
}
