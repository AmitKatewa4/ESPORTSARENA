import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db";
import { requireUser, AuthError } from "@/lib/permissions";
import { slugify } from "@/lib/utils";

const bodySchema = z.object({
  name: z.string().min(2).max(60),
  slug: z.string().min(2).max(60).optional(),
  region: z.string().optional(),
  isRecruiting: z.boolean().optional(),
  logoUrl: z.string().url().optional(),
});

export async function POST(req: Request) {
  try {
    const user = await requireUser();
    const data = bodySchema.parse(await req.json());
    const slug = data.slug || slugify(data.name);
    const team = await prisma.team.create({
      data: {
        slug,
        name: data.name,
        region: data.region,
        logoUrl: data.logoUrl,
        isRecruiting: data.isRecruiting ?? false,
        captainId: user.id,
      },
    });
    return NextResponse.json({ team }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) return NextResponse.json({ error: err.message }, { status: err.status });
    if (err instanceof z.ZodError) return NextResponse.json({ error: err.issues }, { status: 400 });
    if (err && typeof err === "object" && "code" in err && (err as { code: string }).code === "P2002") {
      return NextResponse.json({ error: "Slug already in use" }, { status: 409 });
    }
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
