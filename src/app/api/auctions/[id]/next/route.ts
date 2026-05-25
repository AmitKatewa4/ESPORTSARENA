import { NextResponse } from "next/server";
import { prisma } from "@/server/db";
import { requireUser, AuthError } from "@/lib/permissions";
import { assertAuctioneer, pickNextPoolPlayer } from "@/lib/auction-helpers";

// Skip current player (mark UNSOLD if no bid) and move to next.
export async function POST(_: Request, { params }: { params: { id: string } }) {
  try {
    const user = await requireUser();
    const a = await assertAuctioneer(params.id, user.id, user.role);

    await prisma.$transaction(async (tx) => {
      if (a.currentPlayerId) {
        const cur = await tx.auctionPlayer.findUnique({ where: { id: a.currentPlayerId } });
        if (cur && cur.status === "ON_BLOCK") {
          await tx.auctionPlayer.update({
            where: { id: cur.id },
            data: { status: a.currentTeamId ? "SOLD" : "UNSOLD", soldTeamId: a.currentTeamId, soldPrice: a.currentBid },
          });
        }
      }

      const next = await pickNextPoolPlayer(a.id);
      await tx.auction.update({
        where: { id: a.id },
        data: {
          currentPlayerId: next?.id ?? null,
          currentBid: next?.basePrice ?? null,
          currentTeamId: null,
          timerEndsAt: next ? new Date(Date.now() + a.bidTimerSeconds * 1000) : null,
          status: next ? "LIVE" : "COMPLETED",
          completedAt: next ? null : new Date(),
        },
      });
      if (next) {
        await tx.auctionPlayer.update({ where: { id: next.id }, data: { status: "ON_BLOCK" } });
      }
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError) return NextResponse.json({ error: err.message }, { status: err.status });
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
