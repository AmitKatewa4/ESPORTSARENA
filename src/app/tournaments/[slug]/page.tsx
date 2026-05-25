import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/server/db";
import { getSession } from "@/server/auth";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CalendarDays, Users, Gavel, Trophy } from "lucide-react";
import { BracketView } from "@/features/tournaments/bracket-view";
import { RegisterButton } from "@/features/tournaments/register-button";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: { slug: string } }) {
  const t = await prisma.tournament.findUnique({ where: { slug: params.slug } });
  return { title: t?.name ?? "Tournament" };
}

export default async function TournamentDetailPage({ params }: { params: { slug: string } }) {
  const t = await prisma.tournament.findUnique({
    where: { slug: params.slug },
    include: {
      game: true,
      organizer: true,
      registrations: {
        include: { team: true, soloUser: true },
        orderBy: { createdAt: "asc" },
      },
      matches: {
        orderBy: [{ round: "asc" }, { matchNumber: "asc" }],
        include: { sideA: true, sideB: true },
      },
      auction: true,
    },
  });
  if (!t) notFound();

  const session = await getSession();
  const isOrganizer = session?.user?.id === t.organizerId || session?.user?.role === "ADMIN";

  return (
    <div className="container py-10">
      <div className="mb-8 flex flex-wrap items-start gap-6">
        <div className="grid h-16 w-16 place-items-center rounded-xl bg-primary/15 text-primary">
          <Trophy className="h-8 w-8" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary">{t.game.name}</Badge>
            <Badge>{t.status.replace(/_/g, " ").toLowerCase()}</Badge>
            <Badge variant="outline">{t.structure.replace(/_/g, "-").toLowerCase()}</Badge>
          </div>
          <h1 className="mt-3 font-display text-3xl font-bold md:text-4xl">{t.name}</h1>
          <p className="mt-2 max-w-2xl text-muted-foreground">{t.description}</p>
        </div>
        <div className="flex flex-col items-end gap-2">
          {t.auction && (
            <Button asChild variant="outline">
              <Link href={`/tournaments/${t.slug}/auction`}>
                <Gavel className="h-4 w-4" /> Auction
              </Link>
            </Button>
          )}
          {isOrganizer ? (
            <Button asChild>
              <Link href={`/dashboard/tournaments/${t.id}`}>Manage</Link>
            </Button>
          ) : (
            <RegisterButton tournamentId={t.id} entryMode={t.entryMode} status={t.status} />
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-6 min-w-0">
          <Card>
            <CardContent className="p-6">
              <h2 className="mb-4 font-display text-lg font-semibold">Bracket</h2>
              {t.matches.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  Bracket not generated yet. {isOrganizer ? "Generate it from the manage view." : "Stay tuned."}
                </p>
              ) : (
                <BracketView
                  matches={t.matches.map((m) => ({
                    id: m.id,
                    round: m.round,
                    matchNumber: m.matchNumber,
                    sideAName: m.sideA?.name ?? null,
                    sideBName: m.sideB?.name ?? null,
                    status: m.status,
                    result: (m.result as { scoreA?: number; scoreB?: number } | null) ?? null,
                  }))}
                />
              )}
            </CardContent>
          </Card>

          {t.rulesMd && (
            <Card>
              <CardContent className="p-6">
                <h2 className="mb-3 font-display text-lg font-semibold">Rules</h2>
                <pre className="whitespace-pre-wrap font-sans text-sm text-muted-foreground">{t.rulesMd}</pre>
              </CardContent>
            </Card>
          )}
        </div>

        <aside className="space-y-6">
          <Card>
            <CardContent className="space-y-3 p-6 text-sm">
              <Row icon={CalendarDays} label="Starts">
                {t.startsAt ? new Date(t.startsAt).toLocaleString() : "TBA"}
              </Row>
              <Row icon={Users} label="Slots">
                {t.registrations.length}/{t.slots} registered
              </Row>
              <Row icon={Trophy} label="Entry mode">
                {t.entryMode === "TEAM" ? "Teams" : "Solo players"}
              </Row>
              <div className="border-t border-border pt-3 text-muted-foreground">
                Organized by{" "}
                <Link
                  href={`/players/${t.organizer.handle ?? t.organizer.id}`}
                  className="text-foreground hover:text-primary"
                >
                  {t.organizer.handle ?? t.organizer.name}
                </Link>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <h3 className="mb-3 font-display font-semibold">Participants ({t.registrations.length})</h3>
              <ul className="space-y-2 text-sm">
                {t.registrations.map((r) => {
                  const name = r.team?.name ?? r.soloUser?.handle ?? r.soloUser?.name ?? "—";
                  const href = r.team ? `/teams/${r.team.slug}` : r.soloUser?.handle ? `/players/${r.soloUser.handle}` : "#";
                  return (
                    <li key={r.id} className="flex items-center justify-between">
                      <Link href={href} className="truncate hover:text-primary">
                        {name}
                      </Link>
                      <Badge variant={r.status === "APPROVED" ? "default" : "outline"}>{r.status.toLowerCase()}</Badge>
                    </li>
                  );
                })}
                {t.registrations.length === 0 && <li className="text-muted-foreground">No entries yet.</li>}
              </ul>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}

function Row({
  icon: Icon,
  label,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-3">
      <Icon className="mt-0.5 h-4 w-4 text-muted-foreground" />
      <div className="flex-1">
        <div className="text-xs uppercase tracking-wider text-muted-foreground">{label}</div>
        <div className="mt-0.5">{children}</div>
      </div>
    </div>
  );
}
