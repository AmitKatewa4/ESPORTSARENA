import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db";
import { requireUser, AuthError } from "@/lib/permissions";

const bodySchema = z.object({
  scoreA: z.number().int(),
  scoreB: z.number().int(),
  stats: z.record(z.record(z.union([z.number(), z.string()]))).optional(),
  finalize: z.boolean().default(false),
});

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  try {
    const user = await requireUser();
    const data = bodySchema.parse(await req.json());

    const match = await prisma.match.findUnique({
      where: { id: params.id },
      include: { tournament: true },
    });
    if (!match) return NextResponse.json({ error: "Not found" }, { status: 404 });

    const isOrganizer =
      match.tournament.organizerId === user.id || user.role === "ADMIN";
    const isScorer = match.scorerId === user.id;
    if (!isOrganizer && !isScorer)
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const winnerSide =
      data.scoreA === data.scoreB ? "draw" : data.scoreA > data.scoreB ? "A" : "B";

    const result = {
      scoreA: data.scoreA,
      scoreB: data.scoreB,
      stats: data.stats ?? {},
      winnerSide,
    };

    const updated = await prisma.match.update({
      where: { id: match.id },
      data: {
        result,
        status: data.finalize ? "COMPLETED" : "LIVE",
        startedAt: match.startedAt ?? new Date(),
        completedAt: data.finalize ? new Date() : null,
      },
    });

    // Advance winner to next round (single-elim only — round-robin/swiss handled separately later).
    if (data.finalize && match.tournament.structure === "SINGLE_ELIM" && winnerSide !== "draw") {
      const winnerTeamId = winnerSide === "A" ? match.sideAId : match.sideBId;
      if (winnerTeamId) {
        const nextRound = match.round + 1;
        const nextMatchNumber = Math.ceil(match.matchNumber / 2);
        const nextMatch = await prisma.match.findFirst({
          where: {
            tournamentId: match.tournamentId,
            round: nextRound,
            matchNumber: nextMatchNumber,
          },
        });
        if (nextMatch) {
          const slotIsA = match.matchNumber % 2 === 1;
          await prisma.match.update({
            where: { id: nextMatch.id },
            data: slotIsA ? { sideAId: winnerTeamId } : { sideBId: winnerTeamId },
          });
        } else {
          // No next match = final — mark tournament completed.
          await prisma.tournament.update({
            where: { id: match.tournamentId },
            data: { status: "COMPLETED", endsAt: new Date() },
          });
        }
      }
    }

    return NextResponse.json({ match: updated });
  } catch (err) {
    if (err instanceof AuthError) return NextResponse.json({ error: err.message }, { status: err.status });
    if (err instanceof z.ZodError) return NextResponse.json({ error: err.issues }, { status: 400 });
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
