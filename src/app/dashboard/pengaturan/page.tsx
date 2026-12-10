import { SettingsForm } from "@/components/dashboard/settings-form";
import { requireDashboardUser } from "@/lib/auth-guard";
import { prisma } from "@/lib/prisma";

export default async function PengaturanPage() {
  // Hanya Pemilik (OWNER) yang boleh mengubah pengaturan kos
  await requireDashboardUser(["OWNER"]);

  const setting = await prisma.kosSetting.findUnique({
    where: { id: "default" },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-semibold text-kt-text-primary">
          Pengaturan Kos
        </h1>
        <p className="mt-1 text-sm text-kt-text-secondary">
          Atur identitas kos, rekening tujuan transfer, dan aturan denda
          keterlambatan.
        </p>
      </div>

      <SettingsForm
        initial={{
          kosName: setting?.kosName ?? "KosTrack Residence",
          address: setting?.address ?? "",
          ownerPhone: setting?.ownerPhone ?? "",
          bankName: setting?.bankName ?? "BCA",
          bankAccountNumber: setting?.bankAccountNumber ?? "",
          bankAccountHolder: setting?.bankAccountHolder ?? "",
          lateFeePerDay: setting?.lateFeePerDay ?? 10000,
          gracePeriodDays: setting?.gracePeriodDays ?? 3,
        }}
      />
    </div>
  );
}
