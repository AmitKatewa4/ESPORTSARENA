import { NextResponse } from "next/server";
import { prisma } from "@/server/db";
import { requireUser, AuthError } from "@/lib/permissions";
import { assertAuctioneer, pickNextPoolPlayer } from "@/lib/auction-helpers";

export async function POST(_: Request, { params }: { params: { id: string } }) {
  try {
    const user = await requireUser();
    const a = await assertAuctioneer(params.id, user.id, user.role);
    if (a.status !== "DRAFT") return NextResponse.json({ error: "Already started" }, { status: 400 });

    const next = await pickNextPoolPlayer(a.id);
    const timerEnds = next ? new Date(Date.now() + a.bidTimerSeconds * 1000) : null;

    await prisma.$transaction([
      prisma.auction.update({
        where: { id: a.id },
        data: {
          status: "LIVE",
          startedAt: new Date(),
          currentPlayerId: next?.id ?? null,
          currentBid: next?.basePrice ?? null,
          currentTeamId: null,
          timerEndsAt: timerEnds,
        },
      }),
      ...(next
        ? [prisma.auctionPlayer.update({ where: { id: next.id }, data: { status: "ON_BLOCK" } })]
        : []),
    ]);

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError) return NextResponse.json({ error: err.message }, { status: err.status });
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
