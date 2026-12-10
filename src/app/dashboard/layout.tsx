import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { requireDashboardUser } from "@/lib/auth-guard";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireDashboardUser();

  const setting = await prisma.kosSetting.findUnique({
    where: { id: "default" },
    select: { kosName: true },
  });

  return (
    <DashboardShell
      user={user}
      kosName={setting?.kosName ?? "KosTrack Residence"}
    >
      {children}
    </DashboardShell>
  );
}
