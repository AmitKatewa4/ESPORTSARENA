import { NextResponse } from "next/server";
import { prisma } from "@/server/db";
import { requireUser, AuthError } from "@/lib/permissions";
import { assertAuctioneer } from "@/lib/auction-helpers";

export async function POST(_: Request, { params }: { params: { id: string } }) {
  try {
    const user = await requireUser();
    await assertAuctioneer(params.id, user.id, user.role);
    await prisma.auction.update({
      where: { id: params.id },
      data: { status: "PAUSED", timerEndsAt: null },
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError) return NextResponse.json({ error: err.message }, { status: err.status });
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
