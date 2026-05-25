import { notFound, redirect } from "next/navigation";
import { getSession } from "@/server/auth";
import { prisma } from "@/server/db";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MatchScoreForm } from "@/features/scoring/match-score-form";

export const dynamic = "force-dynamic";

export default async function ScoreMatchPage({
  params,
}: {
  params: { id: string; matchId: string };
}) {
  const session = await getSession();
  if (!session?.user) redirect("/auth/sign-in");

  const match = await prisma.match.findUnique({
    where: { id: params.matchId },
    include: {
      tournament: { include: { game: true } },
      sideA: true,
      sideB: true,
    },
  });
  if (!match) notFound();

  const t = match.tournament;
  const isOrganizer = t.organizerId === session.user.id || session.user.role === "ADMIN";
  const isScorer = match.scorerId === session.user.id;
  if (!isOrganizer && !isScorer) redirect(`/tournaments/${t.slug}`);

  const fields =
    (t.game.statSchema as { fields?: { key: string; label: string; type: string }[] }).fields ?? [];

  return (
    <div className="container max-w-2xl py-10">
      <Card>
        <CardHeader>
          <CardTitle>
            Round {match.round} · Match {match.matchNumber}
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            {t.name} · {t.game.name}
          </p>
        </CardHeader>
        <CardContent>
          <MatchScoreForm
            matchId={match.id}
            sideALabel={match.sideA?.name ?? "Side A"}
            sideBLabel={match.sideB?.name ?? "Side B"}
            statFields={fields}
            initial={(match.result as { scoreA?: number; scoreB?: number; stats?: Record<string, Record<string, number>> } | null) ?? undefined}
            status={match.status}
          />
        </CardContent>
      </Card>
    </div>
  );
}
