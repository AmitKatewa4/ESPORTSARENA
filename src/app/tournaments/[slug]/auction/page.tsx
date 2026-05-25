import { notFound } from "next/navigation";
import { prisma } from "@/server/db";
import { getSession } from "@/server/auth";
import { AuctionRoom } from "@/features/auction/auction-room";

export const dynamic = "force-dynamic";

export default async function AuctionPage({ params }: { params: { slug: string } }) {
  const t = await prisma.tournament.findUnique({
    where: { slug: params.slug },
    include: {
      auction: {
        include: {
          players: { include: { player: true, soldTeam: true }, orderBy: { orderIndex: "asc" } },
          budgets: { include: { team: true } },
        },
      },
      organizer: true,
    },
  });
  if (!t || !t.auction) notFound();

  const session = await getSession();
  const isAuctioneer = session?.user?.id === t.organizerId || session?.user?.role === "ADMIN";

  return (
    <AuctionRoom
      tournament={{ id: t.id, slug: t.slug, name: t.name }}
      auction={{
        id: t.auction.id,
        status: t.auction.status,
        currentPlayerId: t.auction.currentPlayerId,
        currentBid: t.auction.currentBid,
        currentTeamId: t.auction.currentTeamId,
        timerEndsAt: t.auction.timerEndsAt?.toISOString() ?? null,
        bidIncrement: t.auction.bidIncrement,
      }}
      players={t.auction.players.map((p) => ({
        id: p.id,
        playerUserId: p.playerUserId,
        name: p.player.name ?? p.player.handle ?? "Player",
        handle: p.player.handle,
        category: p.category,
        basePrice: p.basePrice,
        status: p.status,
        soldPrice: p.soldPrice,
        soldTeamName: p.soldTeam?.name ?? null,
      }))}
      budgets={t.auction.budgets.map((b) => ({
        teamId: b.teamId,
        teamName: b.team.name,
        budgetTotal: b.budgetTotal,
        budgetRemaining: b.budgetRemaining,
      }))}
      viewerUserId={session?.user?.id ?? null}
      isAuctioneer={isAuctioneer}
    />
  );
}
