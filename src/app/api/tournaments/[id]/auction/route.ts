import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db";
import { requireUser, AuthError } from "@/lib/permissions";

const bodySchema = z.object({
  defaultBudget: z.number().int().min(1000),
  bidIncrement: z.number().int().min(100),
  bidTimerSeconds: z.number().int().min(5).max(120),
  defaultBasePrice: z.number().int().min(1000).default(1_000_000),
});

export async function POST(req: Request, { params }: { params: { id: string } }) {
  try {
    const user = await requireUser();
    const data = bodySchema.parse(await req.json());

    const t = await prisma.tournament.findUnique({
      where: { id: params.id },
      include: {
        registrations: {
          where: { status: "APPROVED" },
          include: { team: { include: { members: { include: { user: true } }, captain: true } }, soloUser: true },
        },
      },
    });
    if (!t) return NextResponse.json({ error: "Not found" }, { status: 404 });
    if (t.organizerId !== user.id && user.role !== "ADMIN")
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const auction = await prisma.$transaction(async (tx) => {
      const a = await tx.auction.create({
        data: {
          tournamentId: t.id,
          defaultBudget: data.defaultBudget,
          bidIncrement: data.bidIncrement,
          bidTimerSeconds: data.bidTimerSeconds,
          status: "DRAFT",
        },
      });

      // Enroll approved teams with budgets
      for (const r of t.registrations) {
        if (r.team) {
          await tx.auctionBudget.create({
            data: {
              auctionId: a.id,
              teamId: r.team.id,
              budgetTotal: data.defaultBudget,
              budgetRemaining: data.defaultBudget,
            },
          });
        }
      }

      // Build pool: approved solo entrants + all team members (excluding captains who are budget holders)
      const seen = new Set<string>();
      const playerUserIds: string[] = [];
      for (const r of t.registrations) {
        if (r.soloUser && !seen.has(r.soloUser.id)) {
          seen.add(r.soloUser.id);
          playerUserIds.push(r.soloUser.id);
        }
        if (r.team) {
          for (const m of r.team.members) {
            if (!seen.has(m.userId) && m.userId !== r.team.captainId) {
              seen.add(m.userId);
              playerUserIds.push(m.userId);
            }
          }
        }
      }

      let order = 0;
      for (const uid of playerUserIds) {
        await tx.auctionPlayer.create({
          data: {
            auctionId: a.id,
            playerUserId: uid,
            basePrice: data.defaultBasePrice,
            category: "UNCAPPED",
            status: "POOL",
            orderIndex: order++,
          },
        });
      }

      return a;
    });

    return NextResponse.json({ auction }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) return NextResponse.json({ error: err.message }, { status: err.status });
    if (err instanceof z.ZodError) return NextResponse.json({ error: err.issues }, { status: 400 });
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
