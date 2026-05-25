import { prisma } from "@/server/db";
import { AuthError } from "@/lib/permissions";

export async function assertAuctioneer(auctionId: string, userId: string, role: string) {
  const a = await prisma.auction.findUnique({
    where: { id: auctionId },
    include: { tournament: true },
  });
  if (!a) throw new AuthError("Auction not found", 404);
  if (a.tournament.organizerId !== userId && role !== "ADMIN")
    throw new AuthError("Not the auctioneer", 403);
  return a;
}

export async function pickNextPoolPlayer(auctionId: string) {
  return prisma.auctionPlayer.findFirst({
    where: { auctionId, status: "POOL" },
    orderBy: { orderIndex: "asc" },
  });
}
