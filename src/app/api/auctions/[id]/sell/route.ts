import { NextResponse } from "next/server";
import { prisma } from "@/server/db";
import { requireUser, AuthError } from "@/lib/permissions";
import { assertAuctioneer, pickNextPoolPlayer } from "@/lib/auction-helpers";

export async function POST(_: Request, { params }: { params: { id: string } }) {
  try {
    const user = await requireUser();
    const a = await assertAuctioneer(params.id, user.id, user.role);
    if (!a.currentPlayerId) return NextResponse.json({ error: "No player on the block" }, { status: 400 });

    await prisma.$transaction(async (tx) => {
      const cur = await tx.auctionPlayer.findUnique({ where: { id: a.currentPlayerId! } });
      if (!cur) return;

      if (a.currentTeamId && a.currentBid && a.currentBid > 0) {
        // SOLD — debit team budget and assign player to roster
        await tx.auctionPlayer.update({
          where: { id: cur.id },
          data: { status: "SOLD", soldTeamId: a.currentTeamId, soldPrice: a.currentBid },
        });
        const budget = await tx.auctionBudget.findUnique({
          where: { auctionId_teamId: { auctionId: a.id, teamId: a.currentTeamId } },
        });
        if (budget) {
          await tx.auctionBudget.update({
            where: { id: budget.id },
            data: { budgetRemaining: { decrement: a.currentBid } },
          });
        }
        await tx.teamMember.upsert({
          where: { teamId_userId: { teamId: a.currentTeamId, userId: cur.playerUserId } },
          update: {},
          create: { teamId: a.currentTeamId, userId: cur.playerUserId, role: "player" },
        });
      } else {
        await tx.auctionPlayer.update({ where: { id: cur.id }, data: { status: "UNSOLD" } });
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
