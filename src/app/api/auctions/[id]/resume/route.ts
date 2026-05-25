import { NextResponse } from "next/server";
import { prisma } from "@/server/db";
import { requireUser, AuthError } from "@/lib/permissions";
import { assertAuctioneer } from "@/lib/auction-helpers";

export async function POST(_: Request, { params }: { params: { id: string } }) {
  try {
    const user = await requireUser();
    const a = await assertAuctioneer(params.id, user.id, user.role);
    const timerEnds = a.currentPlayerId ? new Date(Date.now() + a.bidTimerSeconds * 1000) : null;
    await prisma.auction.update({
      where: { id: params.id },
      data: { status: "LIVE", timerEndsAt: timerEnds },
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError) return NextResponse.json({ error: err.message }, { status: err.status });
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
