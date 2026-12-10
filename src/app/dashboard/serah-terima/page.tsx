import {
  HandoverManager,
  type ContractOptionDTO,
  type HandoverRowDTO,
} from "@/components/dashboard/handover-manager";
import { requireDashboardUser } from "@/lib/auth-guard";
import { prisma } from "@/lib/prisma";

export default async function SerahTerimaPage() {
  await requireDashboardUser();

  const [handovers, activeContracts] = await Promise.all([
    prisma.handoverChecklist.findMany({
      orderBy: { handoverDate: "desc" },
      include: {
        room: { select: { code: true } },
        contract: {
          include: { tenant: { select: { fullName: true } } },
        },
        items: true,
        photos: true,
      },
    }),
    prisma.contract.findMany({
      where: { status: "ACTIVE" },
      include: {
        room: { select: { code: true } },
        tenant: { select: { fullName: true } },
      },
    }),
  ]);

  const handoverDTOs: HandoverRowDTO[] = handovers.map((h) => ({
    id: h.id,
    type: h.type,
    status: h.status,
    handoverDate: h.handoverDate.toISOString(),
    roomCode: h.room.code,
    tenantName: h.contract.tenant.fullName,
    depositInitial: h.depositInitial,
    depositDeduction: h.depositDeduction,
    depositRefunded: h.depositRefunded,
    tenantAgreedAt: h.tenantAgreedAt ? h.tenantAgreedAt.toISOString() : null,
    items: h.items.map((it) => ({
      id: it.id,
      areaName: it.areaName,
      condition: it.condition,
      deductionAmount: it.deductionAmount,
    })),
    photos: h.photos.map((p) => ({
      id: p.id,
      photoUrl: p.photoUrl,
    })),
  }));

  const contractOptions: ContractOptionDTO[] = activeContracts.map((c) => ({
    id: c.id,
    label: `${c.room.code} — ${c.tenant.fullName}`,
    depositAmount: c.depositAmount,
  }));

  return (
    <HandoverManager handovers={handoverDTOs} contracts={contractOptions} />
  );
}
