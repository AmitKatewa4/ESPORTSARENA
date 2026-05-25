import Link from "next/link";
import { prisma } from "@/server/db";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CalendarDays, Trophy, Plus } from "lucide-react";

export const metadata = { title: "Tournaments" };
export const revalidate = 30;

const statusVariant: Record<string, "default" | "live" | "secondary" | "outline"> = {
  OPEN_REGISTRATION: "default",
  IN_PROGRESS: "live",
  COMPLETED: "secondary",
  REGISTRATION_CLOSED: "outline",
  DRAFT: "outline",
  CANCELLED: "outline",
};

export default async function TournamentsPage({
  searchParams,
}: {
  searchParams: { game?: string; status?: string };
}) {
  const where: { isPublic: boolean; game?: { slug: string }; status?: any } = { isPublic: true };
  if (searchParams.game) where.game = { slug: searchParams.game };
  if (searchParams.status) where.status = searchParams.status.toUpperCase() as any;

  const [tournaments, games] = await Promise.all([
    prisma.tournament.findMany({
      where,
      include: { game: true, _count: { select: { registrations: true } } },
      orderBy: [{ status: "asc" }, { startsAt: "desc" }],
      take: 50,
    }),
    prisma.game.findMany({ where: { isActive: true }, orderBy: { name: "asc" } }),
  ]);

  return (
    <div className="container py-10">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold">Tournaments</h1>
          <p className="mt-2 text-muted-foreground">Open registrations, ongoing brackets and recent champions.</p>
        </div>
        <Button asChild>
          <Link href="/dashboard/tournaments/new">
            <Plus className="h-4 w-4" /> Host tournament
          </Link>
        </Button>
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        <Link href="/tournaments">
          <Badge variant={searchParams.game ? "outline" : "default"}>All</Badge>
        </Link>
        {games.map((g) => (
          <Link key={g.id} href={`/tournaments?game=${g.slug}`}>
            <Badge variant={searchParams.game === g.slug ? "default" : "outline"}>{g.name}</Badge>
          </Link>
        ))}
      </div>

      {tournaments.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center text-muted-foreground">
            <Trophy className="mx-auto mb-3 h-8 w-8" />
            No tournaments match your filter yet.
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tournaments.map((t) => (
            <Link key={t.id} href={`/tournaments/${t.slug}`}>
              <Card className="h-full hover:border-primary/40">
                <CardContent className="p-5">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <Badge variant="secondary">{t.game.name}</Badge>
                    <Badge variant={statusVariant[t.status] ?? "secondary"}>
                      {t.status.replace(/_/g, " ").toLowerCase()}
                    </Badge>
                  </div>
                  <h3 className="font-display text-lg font-semibold leading-tight">{t.name}</h3>
                  <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{t.description}</p>
                  <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                      <CalendarDays className="h-3 w-3" />
                      {t.startsAt ? new Date(t.startsAt).toLocaleDateString() : "TBA"}
                    </span>
                    <span>
                      {t._count.registrations}/{t.slots} entries
                    </span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
