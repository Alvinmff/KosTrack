"use client";

import * as React from "react";
import { Save } from "lucide-react";
import { updateKosSettingAction } from "@/app/dashboard/pengaturan/actions";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

interface SettingsFormProps {
  initial: {
    kosName: string;
    address: string;
    ownerPhone: string;
    bankName: string;
    bankAccountNumber: string;
    bankAccountHolder: string;
    lateFeePerDay: number;
    gracePeriodDays: number;
  };
}

export function SettingsForm({ initial }: SettingsFormProps) {
  const [form, setForm] = React.useState(initial);
  const [saving, setSaving] = React.useState(false);
  const [feedback, setFeedback] = React.useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    const res = await updateKosSettingAction(form);
    setSaving(false);
    setFeedback(res);
  }

  return (
    <Card className="max-w-2xl p-6 sm:p-8">
      <form onSubmit={handleSubmit} className="space-y-4">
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

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="st-name">Nama Kos</Label>
            <Input
              id="st-name"
              required
              value={form.kosName}
              onChange={(e) => setForm({ ...form, kosName: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="st-phone">No. WhatsApp Pemilik</Label>
            <Input
              id="st-phone"
              value={form.ownerPhone}
              onChange={(e) => setForm({ ...form, ownerPhone: e.target.value })}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="st-addr">Alamat Kos</Label>
          <Textarea
            id="st-addr"
            rows={2}
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-1.5">
            <Label htmlFor="st-bank">Bank</Label>
            <Input
              id="st-bank"
              required
              value={form.bankName}
              onChange={(e) => setForm({ ...form, bankName: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="st-rek">No. Rekening</Label>
            <Input
              id="st-rek"
              required
              value={form.bankAccountNumber}
              onChange={(e) =>
                setForm({ ...form, bankAccountNumber: e.target.value })
              }
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="st-holder">Atas Nama</Label>
            <Input
              id="st-holder"
              required
              value={form.bankAccountHolder}
              onChange={(e) =>
                setForm({ ...form, bankAccountHolder: e.target.value })
              }
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="st-fee">Denda Keterlambatan / Hari (Rp)</Label>
            <Input
              id="st-fee"
              type="number"
              min={0}
              required
              value={form.lateFeePerDay}
              onChange={(e) =>
                setForm({ ...form, lateFeePerDay: Number(e.target.value) })
              }
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="st-grace">Masa Tenggang (Hari)</Label>
            <Input
              id="st-grace"
              type="number"
              min={0}
              max={30}
              required
              value={form.gracePeriodDays}
              onChange={(e) =>
                setForm({ ...form, gracePeriodDays: Number(e.target.value) })
              }
            />
          </div>
        </div>

        <div className="pt-2">
          <Button type="submit" disabled={saving} className="gap-2">
            <Save className="h-4 w-4" />
            {saving ? "Menyimpan..." : "Simpan Pengaturan"}
          </Button>
        </div>
      </form>
    </Card>
  );
}
