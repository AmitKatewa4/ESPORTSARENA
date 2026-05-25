import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db";
import { requireUser, AuthError } from "@/lib/permissions";

const bodySchema = z.object({ entryMode: z.enum(["TEAM", "SOLO"]) });

export async function POST(req: Request, { params }: { params: { id: string } }) {
  try {
    const user = await requireUser();
    const { entryMode } = bodySchema.parse(await req.json());

    const t = await prisma.tournament.findUnique({ where: { id: params.id } });
    if (!t) return NextResponse.json({ error: "Tournament not found" }, { status: 404 });
    if (t.status !== "OPEN_REGISTRATION")
      return NextResponse.json({ error: "Registration closed" }, { status: 400 });
    if (t.entryMode !== entryMode)
      return NextResponse.json({ error: `Tournament is ${t.entryMode.toLowerCase()}-only` }, { status: 400 });

    if (entryMode === "TEAM") {
      const captainedTeam = await prisma.team.findFirst({ where: { captainId: user.id } });
      if (!captainedTeam)
        return NextResponse.json({ error: "Create a team first (only captains can register)" }, { status: 400 });
      const reg = await prisma.registration.create({
        data: { tournamentId: t.id, teamId: captainedTeam.id, status: "PENDING" },
      });
      return NextResponse.json({ registration: reg }, { status: 201 });
    }

    const reg = await prisma.registration.create({
      data: { tournamentId: t.id, soloUserId: user.id, status: "PENDING" },
    });
    return NextResponse.json({ registration: reg }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) return NextResponse.json({ error: err.message }, { status: err.status });
    if (err instanceof z.ZodError) return NextResponse.json({ error: err.issues }, { status: 400 });
    if (err && typeof err === "object" && "code" in err && (err as { code: string }).code === "P2002") {
      return NextResponse.json({ error: "Already registered" }, { status: 409 });
    }
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
