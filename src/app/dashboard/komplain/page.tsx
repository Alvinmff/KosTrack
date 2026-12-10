import {
  TicketsManager,
  type TicketRowDTO,
} from "@/components/dashboard/tickets-manager";
import { requireDashboardUser } from "@/lib/auth-guard";
import { prisma } from "@/lib/prisma";

export default async function KomplainPage() {
  await requireDashboardUser();

  const tickets = await prisma.ticket.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      room: { select: { code: true } },
      contract: {
        include: { tenant: { select: { fullName: true } } },
      },
    },
  });

  const ticketDTOs: TicketRowDTO[] = tickets.map((t) => ({
    id: t.id,
    roomCode: t.room.code,
    tenantName: t.contract?.tenant.fullName ?? null,
    title: t.title,
    description: t.description,
    category: t.category,
    status: t.status,
    photoUrl: t.photoUrl,
    resolutionNotes: t.resolutionNotes,
    createdAt: t.createdAt.toISOString(),
  }));

  return <TicketsManager tickets={ticketDTOs} />;
}
