import {
  TenantsManager,
  type ContractRowDTO,
} from "@/components/dashboard/tenants-manager";
import { isManagerOrOwner, requireDashboardUser } from "@/lib/auth-guard";
import { prisma } from "@/lib/prisma";
import { maskNik } from "@/lib/utils";

export default async function PenghuniPage() {
  const user = await requireDashboardUser();

  const [contracts, availableRooms] = await Promise.all([
    prisma.contract.findMany({
      orderBy: [{ status: "asc" }, { startDate: "desc" }],
      include: {
        room: { select: { code: true } },
        tenant: true,
        tokens: {
          where: { revokedAt: null, expiresAt: { gt: new Date() } },
          orderBy: { createdAt: "desc" },
          take: 1,
          select: { token: true },
        },
      },
    }),
    prisma.room.findMany({
      where: { status: "AVAILABLE" },
      orderBy: { code: "asc" },
      select: { id: true, code: true, monthlyPrice: true },
    }),
  ]);

  const contractDTOs: ContractRowDTO[] = contracts.map((c) => ({
    id: c.id,
    status: c.status,
    startDate: c.startDate.toISOString(),
    endDate: c.endDate.toISOString(),
    durationMonths: c.durationMonths,
    monthlyRent: c.monthlyRent,
    depositAmount: c.depositAmount,
    billingDay: c.billingDay,
    roomCode: c.room.code,
    activeToken: c.tokens[0]?.token ?? null,
    tenant: {
      id: c.tenant.id,
      fullName: c.tenant.fullName,
      phone: c.tenant.phone,
      // NIK selalu disensor sebelum dikirim ke client component
      maskedNik: maskNik(c.tenant.nik),
      emergencyName: c.tenant.emergencyName,
      emergencyPhone: c.tenant.emergencyPhone,
      occupation: c.tenant.occupation,
      notes: c.tenant.notes,
    },
  }));

  return (
    <TenantsManager
      contracts={contractDTOs}
      availableRooms={availableRooms}
      canManage={isManagerOrOwner(user.role)}
    />
  );
}
