import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db";
import { requireUser, AuthError } from "@/lib/permissions";

const bodySchema = z.object({ incrementMultiplier: z.number().int().min(1).max(20).default(1) });

export async function POST(req: Request, { params }: { params: { id: string } }) {
  try {
    const user = await requireUser();
    const { incrementMultiplier } = bodySchema.parse(await req.json());

    const result = await prisma.$transaction(async (tx) => {
      const a = await tx.auction.findUnique({
        where: { id: params.id },
        include: { tournament: true },
      });
      if (!a) throw new AuthError("Auction not found", 404);
      if (a.status !== "LIVE") throw new AuthError("Auction is not live", 400);
      if (!a.currentPlayerId) throw new AuthError("No player on the block", 400);

      const myTeam = await tx.team.findFirst({ where: { captainId: user.id } });
      if (!myTeam) throw new AuthError("Only team captains can bid", 403);

      const budget = await tx.auctionBudget.findUnique({
        where: { auctionId_teamId: { auctionId: a.id, teamId: myTeam.id } },
      });
      if (!budget) throw new AuthError("Your team isn't enrolled in this auction", 403);

      const incBy = a.bidIncrement * incrementMultiplier;
      const newBid = (a.currentBid ?? 0) + incBy;
      if (newBid < (a.currentBid ?? 0) + a.bidIncrement)
        throw new AuthError("Bid must beat the current bid", 400);
      if (newBid > budget.budgetRemaining)
        throw new AuthError("Not enough budget", 400);

      const newTimerEnds = new Date(Date.now() + a.bidTimerSeconds * 1000);

      return tx.auction.update({
        where: { id: a.id },
        data: {
          currentBid: newBid,
          currentTeamId: myTeam.id,
          timerEndsAt: newTimerEnds,
        },
      });
    });

    return NextResponse.json({ auction: result });
  } catch (err) {
    if (err instanceof AuthError) return NextResponse.json({ error: err.message }, { status: err.status });
    if (err instanceof z.ZodError) return NextResponse.json({ error: err.issues }, { status: 400 });
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
