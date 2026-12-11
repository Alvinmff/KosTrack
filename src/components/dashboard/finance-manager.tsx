"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  ArrowDownRight,
  ArrowUpRight,
  Download,
  DoorOpen,
  Plus,
  RefreshCw,
  Trash2,
  TriangleAlert,
  WalletCards,
} from "lucide-react";
import {
  createFinanceTransactionAction,
  createRecurringExpenseAction,
  deleteFinanceTransactionAction,
  deleteRecurringExpenseAction,
  generateRecurringExpensesAction,
} from "@/app/dashboard/keuangan/actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn, formatRupiah } from "@/lib/utils";

export type FinanceCategory =
  | "ROOM_RENT"
  | "DEPOSIT"
  | "OTHER_INCOME"
  | "UTILITIES"
  | "SALARY"
  | "MAINTENANCE"
  | "SUPPLIES"
  | "INTERNET"
  | "CLEANING"
  | "TAX"
  | "INSURANCE"
  | "DEPOSIT_REFUND"
  | "OTHER_EXPENSE";

export interface FinanceCategorySummary {
  category: string;
  amount: number;
}

export interface FinanceTransactionDTO {
  id: string;
  type: "INCOME" | "EXPENSE";
  category: FinanceCategory;
  amount: number;
  transactionDate: string;
  description: string | null;
  isFixedCost: boolean;
  source: "invoice" | "manual";
}

export interface RecurringExpenseDTO {
  id: string;
  name: string;
  category: FinanceCategory;
  amount: number;
  dayOfMonth: number;
  active: boolean;
  nextDueDate: string;
}

interface FinanceManagerProps {
  month: number;
  year: number;
  previousMonth: number;
  previousYear: number;
  summary: {
    income: number;
    expenses: number;
    profit: number;
    previousIncome: number;
    previousExpenses: number;
    previousProfit: number;
  };
  outstanding: {
    amount: number;
    count: number;
    unpaidCount: number;
    pendingVerificationCount: number;
  };
  occupancy: {
    occupied: number;
    total: number;
  };
  incomeCategories: FinanceCategorySummary[];
  expenseCategories: FinanceCategorySummary[];
  transactions: FinanceTransactionDTO[];
  recurringExpenses: RecurringExpenseDTO[];
  canManage: boolean;
}

const CATEGORY_LABEL: Record<FinanceCategory, string> = {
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

const MONTH_NAMES = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" });
}

function percentageChange(current: number, previous: number) {
  if (previous === 0) return current === 0 ? 0 : 100;
  return ((current - previous) / Math.abs(previous)) * 100;
}

export function FinanceManager(props: FinanceManagerProps) {
  const router = useRouter();
  const [transactionOpen, setTransactionOpen] = React.useState(false);
  const [recurringOpen, setRecurringOpen] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [feedback, setFeedback] = React.useState<{ ok: boolean; message: string } | null>(null);
  const [transaction, setTransaction] = React.useState({
    type: "EXPENSE" as "INCOME" | "EXPENSE",
    category: "UTILITIES" as FinanceCategory,
    amount: "",
    transactionDate: new Date().toISOString().slice(0, 10),
    description: "",
    isFixedCost: false,
  });
  const [recurring, setRecurring] = React.useState({
    name: "",
    category: "UTILITIES" as FinanceCategory,
    amount: "",
    dayOfMonth: "1",
  });

  function changePeriod(month: number, year: number) {
    router.push(`/dashboard/keuangan?month=${month}&year=${year}`);
  }

  async function submitTransaction(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setFeedback(null);
    const res = await createFinanceTransactionAction({ ...transaction, amount: Number(transaction.amount) });
    setLoading(false);
    setFeedback(res);
    if (res.ok) {
      setTransactionOpen(false);
      setTransaction({ ...transaction, amount: "", description: "", isFixedCost: false });
    }
  }

  async function submitRecurring(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setFeedback(null);
    const res = await createRecurringExpenseAction({ ...recurring, amount: Number(recurring.amount), dayOfMonth: Number(recurring.dayOfMonth) });
    setLoading(false);
    setFeedback(res);
    if (res.ok) {
      setRecurringOpen(false);
      setRecurring({ name: "", category: "UTILITIES", amount: "", dayOfMonth: "1" });
    }
  }

  async function generateRecurring() {
    setLoading(true);
    setFeedback(null);
    const res = await generateRecurringExpensesAction({ periodMonth: props.month, periodYear: props.year });
    setLoading(false);
    setFeedback(res);
  }

  async function deleteTransaction(id: string) {
    if (!window.confirm("Hapus transaksi ini?")) return;
    setLoading(true);
    const res = await deleteFinanceTransactionAction(id);
    setLoading(false);
    setFeedback(res);
  }

  async function deleteRecurring(id: string) {
    if (!window.confirm("Hapus template biaya tetap ini?")) return;
    setLoading(true);
    const res = await deleteRecurringExpenseAction(id);
    setLoading(false);
    setFeedback(res);
  }

  const incomeChange = percentageChange(props.summary.income, props.summary.previousIncome);
  const expenseChange = percentageChange(props.summary.expenses, props.summary.previousExpenses);
  const profitChange = percentageChange(props.summary.profit, props.summary.previousProfit);
  const occupancyRate = props.occupancy.total === 0
    ? 0
    : (props.occupancy.occupied / props.occupancy.total) * 100;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-kt-text-primary">Manajemen Keuangan</h1>
          <p className="mt-1 text-sm text-kt-text-secondary">{MONTH_NAMES[props.month - 1]} {props.year} • Pembayaran lunas dihitung sebagai uang masuk otomatis.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <select aria-label="Pilih bulan" value={props.month} onChange={(e) => changePeriod(Number(e.target.value), props.year)} className="h-10 rounded-full border border-input bg-kt-surface px-4 text-xs font-semibold text-kt-text-primary">
            {MONTH_NAMES.map((name, index) => <option key={name} value={index + 1}>{name}</option>)}
          </select>
          <select aria-label="Pilih tahun" value={props.year} onChange={(e) => changePeriod(props.month, Number(e.target.value))} className="h-10 rounded-full border border-input bg-kt-surface px-4 text-xs font-semibold text-kt-text-primary">
            {[props.year - 1, props.year, props.year + 1].map((year) => <option key={year} value={year}>{year}</option>)}
          </select>
          {props.canManage && <Button size="sm" type="button" onClick={() => setTransactionOpen(true)} className="gap-1.5"><Plus className="h-4 w-4" />Catat Transaksi</Button>}
          <a href={`/api/keuangan/export?month=${props.month}&year=${props.year}`} className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-kt-surface px-4 text-xs font-semibold text-kt-text-primary">
            <Download className="h-3.5 w-3.5" /> Unduh Excel
          </a>
        </div>
      </div>

      {feedback && <div className={cn("rounded-2xl border px-4 py-3 text-sm font-medium", feedback.ok ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-rose-200 bg-rose-50 text-rose-800")}>{feedback.message}</div>}

      {transactionOpen && (
        <Card className="p-5 sm:p-6">
          <form onSubmit={submitTransaction} className="space-y-4">
            <div className="flex items-center justify-between"><h2 className="font-heading text-lg font-bold text-kt-text-primary">Catat Pemasukan / Pengeluaran</h2><Button type="button" variant="ghost" size="sm" onClick={() => setTransactionOpen(false)}>Tutup</Button></div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="space-y-1.5"><Label>Jenis</Label><select value={transaction.type} onChange={(e) => setTransaction({ ...transaction, type: e.target.value as "INCOME" | "EXPENSE", category: e.target.value === "INCOME" ? "OTHER_INCOME" : "OTHER_EXPENSE" })} className="h-10 w-full rounded-xl border border-input bg-kt-surface px-3 text-sm"><option value="INCOME">Pemasukan</option><option value="EXPENSE">Pengeluaran</option></select></div>
              <div className="space-y-1.5"><Label>Kategori</Label><select value={transaction.category} onChange={(e) => setTransaction({ ...transaction, category: e.target.value as FinanceCategory })} className="h-10 w-full rounded-xl border border-input bg-kt-surface px-3 text-sm">{(Object.keys(CATEGORY_LABEL) as FinanceCategory[]).filter((category) => transaction.type === "INCOME" ? ["ROOM_RENT", "DEPOSIT", "OTHER_INCOME"].includes(category) : !["ROOM_RENT", "DEPOSIT", "OTHER_INCOME"].includes(category)).map((category) => <option key={category} value={category}>{CATEGORY_LABEL[category]}</option>)}</select></div>
              <div className="space-y-1.5"><Label>Jumlah</Label><Input type="number" min="1" required value={transaction.amount} onChange={(e) => setTransaction({ ...transaction, amount: e.target.value })} /></div>
              <div className="space-y-1.5"><Label>Tanggal</Label><Input type="date" required value={transaction.transactionDate} onChange={(e) => setTransaction({ ...transaction, transactionDate: e.target.value })} /></div>
            </div>
            <div className="space-y-1.5"><Label>Keterangan</Label><Textarea rows={2} value={transaction.description} onChange={(e) => setTransaction({ ...transaction, description: e.target.value })} /></div>
            {transaction.type === "EXPENSE" && <label className="flex items-center gap-2 text-sm text-kt-text-primary"><input type="checkbox" checked={transaction.isFixedCost} onChange={(e) => setTransaction({ ...transaction, isFixedCost: e.target.checked })} /> Masukkan sebagai biaya tetap</label>}
            <Button type="submit" disabled={loading}>Simpan Transaksi</Button>
          </form>
        </Card>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        {[
          { label: "Uang Masuk", value: props.summary.income, change: incomeChange, positive: true, icon: ArrowUpRight },
          { label: "Pengeluaran", value: props.summary.expenses, change: expenseChange, positive: false, icon: ArrowDownRight },
          { label: "Untung Bersih", value: props.summary.profit, change: profitChange, positive: props.summary.profit >= 0, icon: WalletCards },
        ].map((item) => (
          <Card key={item.label} className="p-5">
            <div className="flex items-center justify-between"><p className="text-sm font-semibold text-kt-text-secondary">{item.label}</p><item.icon className={cn("h-5 w-5", item.positive ? "text-kt-success" : "text-kt-danger")} /></div>
            <p className="mt-2 font-heading text-2xl font-extrabold text-kt-text-primary">{formatRupiah(item.value)}</p>
            <p className="mt-1 text-xs text-kt-text-secondary">{item.change >= 0 ? "+" : ""}{item.change.toFixed(1)}% dibanding {MONTH_NAMES[props.previousMonth - 1]} {props.previousYear}</p>
          </Card>
        ))}
      </div>

      <section aria-labelledby="monthly-report-heading" className="space-y-3">
        <div>
          <h2 id="monthly-report-heading" className="font-heading text-lg font-bold text-kt-text-primary">
            Ringkasan tagihan & okupansi
          </h2>
          <p className="text-xs text-kt-text-secondary">
            Tagihan mengikuti bulan jatuh tempo yang dipilih; okupansi menunjukkan kondisi kamar saat ini.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <Card className="p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-kt-text-secondary">Tagihan belum lunas</p>
              <TriangleAlert className="h-5 w-5 text-kt-warning" />
            </div>
            <p className="mt-2 font-heading text-2xl font-extrabold text-kt-text-primary">
              {formatRupiah(props.outstanding.amount)}
            </p>
            <p className="mt-1 text-xs text-kt-text-secondary">
              {props.outstanding.count} tagihan • {props.outstanding.unpaidCount} belum dibayar • {props.outstanding.pendingVerificationCount} menunggu verifikasi
            </p>
          </Card>
          <Card className="p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-kt-text-secondary">Okupansi saat ini</p>
              <DoorOpen className="h-5 w-5 text-kt-primary" />
            </div>
            <p className="mt-2 font-heading text-2xl font-extrabold text-kt-text-primary">
              {props.occupancy.occupied} / {props.occupancy.total} kamar
              <span className="ml-2 text-base font-semibold text-kt-text-secondary">
                ({occupancyRate.toFixed(1)}%)
              </span>
            </p>
            <div
              role="progressbar"
              aria-label="Persentase okupansi kamar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(occupancyRate)}
              className="mt-3 h-2 overflow-hidden rounded-full bg-muted"
            >
              <div
                className="h-full rounded-full bg-kt-primary"
                style={{ width: `${occupancyRate}%` }}
              />
            </div>
          </Card>
        </div>
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        {[{ title: "Pemasukan per Kategori", rows: props.incomeCategories }, { title: "Pengeluaran per Kategori", rows: props.expenseCategories }].map((section) => (
          <Card key={section.title} className="p-5">
            <h2 className="font-heading text-base font-bold text-kt-text-primary">{section.title}</h2>
            {section.rows.length === 0 ? <p className="mt-4 text-sm text-kt-text-secondary">Belum ada data pada periode ini.</p> : <div className="mt-4 space-y-3">{section.rows.map((row) => (
              <div key={row.category}><div className="mb-1 flex justify-between text-sm"><span className="text-kt-text-secondary">{CATEGORY_LABEL[row.category as FinanceCategory] ?? row.category}</span><span className="font-semibold text-kt-text-primary">{formatRupiah(row.amount)}</span></div><div className="h-2 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-kt-primary" style={{ width: `${Math.max(5, (row.amount / Math.max(...section.rows.map((r) => r.amount))) * 100)}%` }} /></div></div>
            ))}</div>}
          </Card>
        ))}
      </div>

      {props.canManage && (
        <Card className="p-5">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div><h2 className="font-heading text-base font-bold text-kt-text-primary">Biaya Tetap / Berulang</h2><p className="mt-1 text-xs text-kt-text-secondary">Catat template bulanan, lalu buat otomatis untuk periode yang dipilih.</p></div>
            <div className="flex gap-2"><Button type="button" variant="outline" size="sm" disabled={loading} onClick={generateRecurring} className="gap-1.5"><RefreshCw className="h-4 w-4" />Catat Periode Ini</Button><Button type="button" size="sm" onClick={() => setRecurringOpen(true)} className="gap-1.5"><Plus className="h-4 w-4" />Tambah Biaya</Button></div>
          </div>
          {recurringOpen && <form onSubmit={submitRecurring} className="mt-4 grid gap-3 rounded-2xl border border-border p-4 sm:grid-cols-4"><div className="space-y-1.5"><Label>Nama Biaya</Label><Input required value={recurring.name} onChange={(e) => setRecurring({ ...recurring, name: e.target.value })} /></div><div className="space-y-1.5"><Label>Kategori</Label><select value={recurring.category} onChange={(e) => setRecurring({ ...recurring, category: e.target.value as FinanceCategory })} className="h-10 w-full rounded-xl border border-input bg-kt-surface px-3 text-sm">{(["UTILITIES", "SALARY", "MAINTENANCE", "SUPPLIES", "INTERNET", "CLEANING", "TAX", "INSURANCE", "OTHER_EXPENSE"] as FinanceCategory[]).map((category) => <option key={category} value={category}>{CATEGORY_LABEL[category]}</option>)}</select></div><div className="space-y-1.5"><Label>Jumlah / Bulan</Label><Input type="number" min="1" required value={recurring.amount} onChange={(e) => setRecurring({ ...recurring, amount: e.target.value })} /></div><div className="space-y-1.5"><Label>Tanggal Jatuh Tempo</Label><Input type="number" min="1" max="31" required value={recurring.dayOfMonth} onChange={(e) => setRecurring({ ...recurring, dayOfMonth: e.target.value })} /></div><div className="sm:col-span-4 flex gap-2"><Button type="submit" size="sm" disabled={loading}>Simpan Template</Button><Button type="button" variant="ghost" size="sm" onClick={() => setRecurringOpen(false)}>Batal</Button></div></form>}
          {props.recurringExpenses.length > 0 && <div className="mt-4 space-y-2">{props.recurringExpenses.map((item) => <div key={item.id} className="flex items-center justify-between rounded-xl border border-border px-3 py-2.5"><div><p className="text-sm font-semibold text-kt-text-primary">{item.name}</p><p className="text-xs text-kt-text-secondary">{CATEGORY_LABEL[item.category]} • Tgl {item.dayOfMonth} • {formatRupiah(item.amount)}</p></div><div className="flex items-center gap-2"><Badge variant={item.active ? "success" : "outline"}>{item.active ? "Aktif" : "Nonaktif"}</Badge><Button type="button" variant="ghost" size="icon" onClick={() => deleteRecurring(item.id)} aria-label="Hapus biaya tetap"><Trash2 className="h-4 w-4 text-kt-danger" /></Button></div></div>)}</div>}
        </Card>
      )}

      <Card className="overflow-hidden">
        <div className="border-b border-border p-5"><h2 className="font-heading text-base font-bold text-kt-text-primary">Riwayat Transaksi</h2></div>
        {props.transactions.length === 0 ? <p className="p-8 text-center text-sm text-kt-text-secondary">Belum ada transaksi pada periode ini.</p> : <div className="divide-y divide-border">{props.transactions.map((item) => <div key={item.id} className="flex items-center justify-between gap-3 px-5 py-3.5"><div className="min-w-0"><div className="flex items-center gap-2"><Badge variant={item.type === "INCOME" ? "success" : "danger"}>{item.type === "INCOME" ? "Masuk" : "Keluar"}</Badge>{item.isFixedCost && <Badge variant="outline">Tetap</Badge>}</div><p className="mt-1 truncate text-sm font-semibold text-kt-text-primary">{item.description || CATEGORY_LABEL[item.category]}</p><p className="text-xs text-kt-text-secondary">{CATEGORY_LABEL[item.category]} • {formatDate(item.transactionDate)}{item.source === "invoice" ? " • Otomatis dari pembayaran" : ""}</p></div><div className="flex shrink-0 items-center gap-2"><p className={cn("font-heading text-sm font-bold", item.type === "INCOME" ? "text-kt-success" : "text-kt-danger")}>{item.type === "INCOME" ? "+" : "-"}{formatRupiah(item.amount)}</p>{props.canManage && item.source === "manual" && <Button type="button" variant="ghost" size="icon" onClick={() => deleteTransaction(item.id)} aria-label="Hapus transaksi"><Trash2 className="h-4 w-4 text-kt-danger" /></Button>}</div></div>)}</div>}
      </Card>
    </div>
  );
}
