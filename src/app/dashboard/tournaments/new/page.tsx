import { redirect } from "next/navigation";
import { getSession } from "@/server/auth";
import { prisma } from "@/server/db";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TournamentForm } from "@/features/tournaments/tournament-form";

export const dynamic = "force-dynamic";

export default async function NewTournamentPage({
  searchParams,
}: {
  searchParams: { game?: string };
}) {
  const session = await getSession();
  if (!session?.user) redirect("/auth/sign-in");

  const games = await prisma.game.findMany({ where: { isActive: true }, orderBy: { name: "asc" } });
  const defaultGame = searchParams.game ? games.find((g) => g.slug === searchParams.game) : null;

  return (
    <div className="container max-w-3xl py-10">
      <Card>
        <CardHeader>
          <CardTitle>Host a tournament</CardTitle>
        </CardHeader>
        <CardContent>
          <TournamentForm games={games.map((g) => ({ id: g.id, name: g.name, slug: g.slug }))} defaultGameId={defaultGame?.id} />
        </CardContent>
      </Card>
    </div>
  );
}
