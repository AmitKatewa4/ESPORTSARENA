import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/server/auth";
import { prisma } from "@/server/db";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, Trophy, Users, Gavel } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await getSession();
  if (!session?.user) redirect("/auth/sign-in");

  const [tournaments, teams] = await Promise.all([
    prisma.tournament.findMany({
      where: { organizerId: session.user.id },
      orderBy: { createdAt: "desc" },
      include: { game: true, _count: { select: { registrations: true, matches: true } } },
    }),
    prisma.team.findMany({
      where: { OR: [{ captainId: session.user.id }, { members: { some: { userId: session.user.id } } }] },
    }),
  ]);

  return (
    <div className="container py-10">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold">Your dashboard</h1>
          <p className="mt-2 text-muted-foreground">
            Welcome back, {session.user.name ?? session.user.handle ?? "player"}.
          </p>
        </div>
        <Button asChild>
          <Link href="/dashboard/tournaments/new">
            <Plus className="h-4 w-4" /> New tournament
          </Link>
        </Button>
      </div>

      <section className="mb-10">
        <h2 className="mb-4 flex items-center gap-2 font-display text-xl font-semibold">
          <Trophy className="h-5 w-5" /> Tournaments you organize
        </h2>
        {tournaments.length === 0 ? (
          <Card>
            <CardContent className="p-10 text-center text-muted-foreground">
              You haven't organized a tournament yet —{" "}
              <Link href="/dashboard/tournaments/new" className="text-primary underline">
                create one
              </Link>
              .
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {tournaments.map((t) => (
              <Link key={t.id} href={`/dashboard/tournaments/${t.id}`}>
                <Card className="hover:border-primary/40">
                  <CardContent className="p-5">
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant="secondary">{t.game.name}</Badge>
                      <Badge>{t.status.replace(/_/g, " ").toLowerCase()}</Badge>
                    </div>
                    <h3 className="mt-2 font-display text-base font-semibold">{t.name}</h3>
                    <div className="mt-2 flex gap-4 text-xs text-muted-foreground">
                      <span>{t._count.registrations} entries</span>
                      <span>{t._count.matches} matches</span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-4 flex items-center gap-2 font-display text-xl font-semibold">
          <Users className="h-5 w-5" /> Your teams
        </h2>
        {teams.length === 0 ? (
          <Card>
            <CardContent className="p-10 text-center text-muted-foreground">
              You aren't part of a team yet —{" "}
              <Link href="/teams/new" className="text-primary underline">
                create one
              </Link>
              .
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {teams.map((t) => (
              <Link key={t.id} href={`/teams/${t.slug}`}>
                <Card className="hover:border-primary/40">
                  <CardContent className="p-5">
                    <h3 className="font-display text-base font-semibold">{t.name}</h3>
                    <div className="mt-1 text-xs text-muted-foreground">
                      {t.captainId === session.user.id ? "Captain" : "Member"}
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
