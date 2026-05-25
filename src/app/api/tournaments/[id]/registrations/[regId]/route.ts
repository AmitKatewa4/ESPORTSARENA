import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db";
import { requireUser, AuthError } from "@/lib/permissions";

const bodySchema = z.object({ status: z.enum(["APPROVED", "REJECTED"]) });

export async function PATCH(
  req: Request,
  { params }: { params: { id: string; regId: string } },
) {
  try {
    const user = await requireUser();
    const { status } = bodySchema.parse(await req.json());

    const t = await prisma.tournament.findUnique({ where: { id: params.id } });
    if (!t) return NextResponse.json({ error: "Not found" }, { status: 404 });
    if (t.organizerId !== user.id && user.role !== "ADMIN")
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const reg = await prisma.registration.update({
      where: { id: params.regId },
      data: { status },
    });
    return NextResponse.json({ registration: reg });
  } catch (err) {
    if (err instanceof AuthError) return NextResponse.json({ error: err.message }, { status: err.status });
    if (err instanceof z.ZodError) return NextResponse.json({ error: err.issues }, { status: 400 });
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
