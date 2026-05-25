import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getSession } from "@/server/auth";
import { prisma } from "@/server/db";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { RegistrationsManager } from "@/features/tournaments/registrations-manager";
import { BracketControls } from "@/features/tournaments/bracket-controls";
import { Gavel } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function ManageTournamentPage({ params }: { params: { id: string } }) {
  const session = await getSession();
  if (!session?.user) redirect("/auth/sign-in");

  const t = await prisma.tournament.findUnique({
    where: { id: params.id },
    include: {
      game: true,
      registrations: { include: { team: true, soloUser: true }, orderBy: { createdAt: "asc" } },
      matches: { include: { sideA: true, sideB: true }, orderBy: [{ round: "asc" }, { matchNumber: "asc" }] },
      auction: true,
    },
  });
  if (!t) notFound();
  if (t.organizerId !== session.user.id && session.user.role !== "ADMIN") redirect("/dashboard");

  return (
    <div className="container py-10">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary">{t.game.name}</Badge>
            <Badge>{t.status.replace(/_/g, " ").toLowerCase()}</Badge>
          </div>
          <h1 className="mt-2 font-display text-3xl font-bold">{t.name}</h1>
          <div className="mt-1 text-sm">
            <Link href={`/tournaments/${t.slug}`} className="text-primary">
              View public page →
            </Link>
          </div>
        </div>
        <Button asChild variant="outline">
          <Link href={`/dashboard/tournaments/${t.id}/auction`}>
            <Gavel className="h-4 w-4" /> {t.auction ? "Manage auction" : "Set up auction"}
          </Link>
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <Card>
            <CardContent className="p-6">
              <h2 className="mb-4 font-display text-lg font-semibold">Matches</h2>
              {t.matches.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  Bracket not generated yet. Approve enough registrations, then generate it.
                </p>
              ) : (
                <ul className="space-y-2">
                  {t.matches.map((m) => (
                    <li
                      key={m.id}
                      className="flex items-center justify-between rounded-md border border-border px-3 py-2 text-sm"
                    >
                      <span className="text-muted-foreground">R{m.round} · M{m.matchNumber}</span>
                      <span className="flex-1 px-3 truncate">
                        {(m.sideA?.name ?? "TBD")} <span className="text-muted-foreground">vs</span>{" "}
                        {(m.sideB?.name ?? "TBD")}
                      </span>
                      <Badge variant={m.status === "LIVE" ? "live" : "outline"}>{m.status.toLowerCase()}</Badge>
                      <Link
                        href={`/dashboard/tournaments/${t.id}/matches/${m.id}`}
                        className="ml-3 text-xs text-primary"
                      >
                        Score →
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>

        <aside className="space-y-6">
          <Card>
            <CardContent className="p-6">
              <h3 className="mb-3 font-display font-semibold">Bracket</h3>
              <BracketControls
                tournamentId={t.id}
                approvedCount={t.registrations.filter((r) => r.status === "APPROVED").length}
                generated={t.matches.length > 0}
              />
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <h3 className="mb-3 font-display font-semibold">Registrations</h3>
              <RegistrationsManager
                tournamentId={t.id}
                registrations={t.registrations.map((r) => ({
                  id: r.id,
                  status: r.status,
                  label: r.team?.name ?? r.soloUser?.handle ?? r.soloUser?.name ?? "—",
                }))}
              />
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}
