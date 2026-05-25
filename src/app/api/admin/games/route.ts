import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db";
import { requireRole, AuthError } from "@/lib/permissions";
import { slugify } from "@/lib/utils";

const fieldSchema = z.object({
  key: z.string().min(1),
  label: z.string().min(1),
  type: z.enum(["int", "decimal", "string"]),
});

const bodySchema = z.object({
  name: z.string().min(2),
  slug: z.string().min(2).optional(),
  description: z.string().optional(),
  iconUrl: z.string().url().optional().nullable(),
  statSchema: z.object({ fields: z.array(fieldSchema).min(1) }),
  formatCatalog: z.object({
    modes: z.array(z.string()).min(1),
    structures: z.array(z.string()).min(1),
  }),
});

export async function POST(req: Request) {
  try {
    await requireRole("ADMIN");
    const json = await req.json();
    const data = bodySchema.parse(json);
    const slug = data.slug || slugify(data.name);
    const created = await prisma.game.create({
      data: {
        slug,
        name: data.name,
        description: data.description,
        iconUrl: data.iconUrl ?? null,
        statSchema: data.statSchema,
        formatCatalog: data.formatCatalog,
      },
    });
    return NextResponse.json({ game: created }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) return NextResponse.json({ error: err.message }, { status: err.status });
    if (err instanceof z.ZodError) return NextResponse.json({ error: err.issues }, { status: 400 });
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function GET() {
  const games = await prisma.game.findMany({ orderBy: { name: "asc" } });
  return NextResponse.json({ games });
}
