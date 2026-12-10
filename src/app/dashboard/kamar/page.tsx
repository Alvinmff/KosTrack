import { RoomsManager, type RoomItemDTO } from "@/components/dashboard/rooms-manager";
import { isManagerOrOwner, requireDashboardUser } from "@/lib/auth-guard";
import { prisma } from "@/lib/prisma";

export default async function KamarPage() {
  const user = await requireDashboardUser();

  const rooms = await prisma.room.findMany({
    orderBy: [{ floor: "asc" }, { code: "asc" }],
    include: {
      contracts: {
        where: { status: "ACTIVE" },
        take: 1,
        include: {
          tenant: { select: { fullName: true } },
        },
      },
    },
  });

  const roomDTOs: RoomItemDTO[] = rooms.map((r) => ({
    id: r.id,
    code: r.code,
    floor: r.floor,
    monthlyPrice: r.monthlyPrice,
    facilities: r.facilities,
    status: r.status,
    description: r.description,
    activeTenantName: r.contracts[0]?.tenant.fullName ?? null,
  }));

  return (
    <RoomsManager rooms={roomDTOs} canManage={isManagerOrOwner(user.role)} />
  );
}
