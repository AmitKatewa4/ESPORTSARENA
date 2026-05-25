import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/server/db";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, Trophy } from "lucide-react";

export async function generateMetadata({ params }: { params: { slug: string } }) {
  const t = await prisma.team.findUnique({ where: { slug: params.slug } });
  return { title: t?.name ?? "Team" };
}

export default async function TeamPage({ params }: { params: { slug: string } }) {
  const team = await prisma.team.findUnique({
    where: { slug: params.slug },
    include: {
      captain: true,
      members: { include: { user: true }, orderBy: { joinedAt: "asc" } },
      registrations: {
        include: { tournament: { include: { game: true } } },
        orderBy: { createdAt: "desc" },
        take: 8,
      },
    },
  });
  if (!team) notFound();

  return (
    <div className="container py-10">
      <div className="flex flex-wrap items-start gap-6">
        <div className="grid h-20 w-20 place-items-center rounded-xl bg-secondary font-display text-2xl font-bold">
          {team.name.slice(0, 2).toUpperCase()}
        </div>
        <div className="flex-1 min-w-0">
          <h1 className="font-display text-3xl font-bold">{team.name}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            {team.region && <span>{team.region}</span>}
            {team.isRecruiting && <Badge variant="accent">Recruiting</Badge>}
            <span>·</span>
            <span>
              Captain:{" "}
              <Link href={`/players/${team.captain.handle ?? team.captain.id}`} className="text-primary">
                {team.captain.handle ?? team.captain.name}
              </Link>
            </span>
          </div>
        </div>
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardContent className="p-6">
            <h2 className="mb-4 flex items-center gap-2 font-display text-lg font-semibold">
              <Users className="h-4 w-4" /> Roster ({team.members.length + 1})
            </h2>
            <ul className="divide-y divide-border">
              <li className="flex items-center justify-between py-3">
                <Link href={`/players/${team.captain.handle ?? team.captain.id}`} className="font-medium">
                  {team.captain.handle ?? team.captain.name}
                </Link>
                <Badge>Captain</Badge>
              </li>
              {team.members.map((m) => (
                <li key={m.id} className="flex items-center justify-between py-3">
                  <Link href={`/players/${m.user.handle ?? m.user.id}`} className="font-medium">
                    {m.user.handle ?? m.user.name}
                  </Link>
                  <Badge variant="secondary">{m.role}</Badge>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <h2 className="mb-4 flex items-center gap-2 font-display text-lg font-semibold">
              <Trophy className="h-4 w-4" /> Tournaments
            </h2>
            {team.registrations.length === 0 ? (
              <p className="text-sm text-muted-foreground">No tournament history yet.</p>
            ) : (
              <ul className="space-y-2">
                {team.registrations.map((r) => (
                  <li key={r.id}>
                    <Link href={`/tournaments/${r.tournament.slug}`} className="block rounded-md p-2 hover:bg-secondary">
                      <div className="text-sm font-medium">{r.tournament.name}</div>
                      <div className="text-xs text-muted-foreground">
                        {r.tournament.game.name} · {r.status.toLowerCase()}
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
