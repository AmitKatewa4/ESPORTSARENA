import { NextResponse } from "next/server";
import { prisma } from "@/server/db";
import { requireUser, AuthError } from "@/lib/permissions";
import { generateSingleElim, generateRoundRobin } from "@/lib/bracket";

export async function POST(_: Request, { params }: { params: { id: string } }) {
  try {
    const user = await requireUser();
    const t = await prisma.tournament.findUnique({
      where: { id: params.id },
      include: { registrations: { where: { status: "APPROVED" }, include: { team: true, soloUser: true } } },
    });
    if (!t) return NextResponse.json({ error: "Not found" }, { status: 404 });
    if (t.organizerId !== user.id && user.role !== "ADMIN")
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const approved = t.registrations;
    if (approved.length < 2) return NextResponse.json({ error: "Need at least 2 approved entries" }, { status: 400 });

    const seeds = approved.map((r) => ({
      id: r.teamId ?? r.soloUserId ?? r.id,
      name: r.team?.name ?? r.soloUser?.handle ?? r.soloUser?.name ?? "—",
    }));

    const matchPlan =
      t.structure === "ROUND_ROBIN" ? generateRoundRobin(seeds) : generateSingleElim(seeds);

    // Wipe existing matches and re-create
    await prisma.match.deleteMany({ where: { tournamentId: t.id } });

    // For TEAM mode we use Match.sideA/sideB FKs (Team).
    // For SOLO we still store the participant IDs but as null FKs; UI will resolve via MatchStat.participantId.
    const created = await prisma.match.createMany({
      data: matchPlan.map((m) => ({
        tournamentId: t.id,
        round: m.round,
        matchNumber: m.matchNumber,
        sideAId: t.entryMode === "TEAM" ? m.sideAId : null,
        sideBId: t.entryMode === "TEAM" ? m.sideBId : null,
        status: "SCHEDULED",
      })),
    });

    await prisma.bracket.upsert({
      where: { tournamentId: t.id },
      update: { structure: matchPlan },
      create: { tournamentId: t.id, structure: matchPlan },
    });

    await prisma.tournament.update({
      where: { id: t.id },
      data: { status: "IN_PROGRESS" },
    });

    return NextResponse.json({ created: created.count });
  } catch (err) {
    if (err instanceof AuthError) return NextResponse.json({ error: err.message }, { status: err.status });
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
