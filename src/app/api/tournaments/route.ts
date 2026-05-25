import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db";
import { requireUser, AuthError } from "@/lib/permissions";
import { slugify } from "@/lib/utils";

const bodySchema = z.object({
  name: z.string().min(3).max(100),
  slug: z.string().optional(),
  description: z.string().optional(),
  rulesMd: z.string().optional(),
  gameId: z.string().min(1),
  entryMode: z.enum(["TEAM", "SOLO"]).default("TEAM"),
  structure: z
    .enum(["SINGLE_ELIM", "DOUBLE_ELIM", "ROUND_ROBIN", "SWISS", "GROUPS_KNOCKOUT"])
    .default("SINGLE_ELIM"),
  slots: z.number().int().min(2).max(256).default(16),
  region: z.string().optional(),
  isPublic: z.boolean().default(true),
  inviteOnly: z.boolean().default(false),
  startsAt: z.string().datetime().optional(),
});

export async function POST(req: Request) {
  try {
    const user = await requireUser();
    const data = bodySchema.parse(await req.json());
    const slug = data.slug || `${slugify(data.name)}-${Math.random().toString(36).slice(2, 6)}`;

    const t = await prisma.tournament.create({
      data: {
        slug,
        name: data.name,
        description: data.description,
        rulesMd: data.rulesMd,
        gameId: data.gameId,
        organizerId: user.id,
        entryMode: data.entryMode,
        structure: data.structure,
        slots: data.slots,
        region: data.region,
        isPublic: data.isPublic,
        inviteOnly: data.inviteOnly,
        status: "OPEN_REGISTRATION",
        startsAt: data.startsAt ? new Date(data.startsAt) : null,
      },
    });

    // Auto-promote first-time organizers
    if (user.role === "USER") {
      await prisma.user.update({ where: { id: user.id }, data: { role: "ORGANIZER" } });
    }

    return NextResponse.json({ tournament: t }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) return NextResponse.json({ error: err.message }, { status: err.status });
    if (err instanceof z.ZodError) return NextResponse.json({ error: err.issues }, { status: 400 });
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
