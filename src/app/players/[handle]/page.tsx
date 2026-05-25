import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { prisma } from "@/server/db";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Globe, Trophy } from "lucide-react";

export async function generateMetadata({ params }: { params: { handle: string } }) {
  const u = await prisma.user.findUnique({ where: { handle: params.handle } });
  return { title: u?.name ?? u?.handle ?? "Player" };
}

export default async function PlayerPage({ params }: { params: { handle: string } }) {
  const user = await prisma.user.findUnique({
    where: { handle: params.handle },
    include: {
      teamMemberships: { include: { team: true } },
      teamsCaptained: true,
    },
  });
  if (!user) notFound();

  const socials = (user.socials as Record<string, string> | null) ?? {};
  const primaryGames = await prisma.game.findMany({
    where: { id: { in: user.primaryGameIds } },
  });

  return (
    <div className="container py-10">
      <div className="flex flex-wrap items-start gap-6">
        <div className="relative h-24 w-24 overflow-hidden rounded-xl bg-secondary">
          {user.image ? (
            <Image src={user.image} alt={user.name ?? ""} fill className="object-cover" />
          ) : (
            <div className="grid h-full w-full place-items-center font-display text-3xl">
              {(user.handle ?? user.name ?? "?").slice(0, 1).toUpperCase()}
            </div>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <h1 className="font-display text-3xl font-bold">{user.name ?? user.handle}</h1>
          <div className="mt-1 text-sm text-muted-foreground">@{user.handle}</div>
          {user.country && (
            <div className="mt-2 inline-flex items-center gap-1.5 text-sm text-muted-foreground">
              <Globe className="h-3.5 w-3.5" /> {user.country}
            </div>
          )}
          {user.bio && <p className="mt-3 max-w-2xl text-muted-foreground">{user.bio}</p>}
          <div className="mt-4 flex flex-wrap gap-2">
            {primaryGames.map((g) => (
              <Badge key={g.id} variant="secondary">
                {g.name}
              </Badge>
            ))}
          </div>
          {Object.keys(socials).length > 0 && (
            <div className="mt-4 flex flex-wrap gap-3 text-sm">
              {Object.entries(socials).map(([k, v]) => (
                <a key={k} href={v} target="_blank" rel="noreferrer" className="text-primary hover:underline">
                  {k}
                </a>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        <Card>
          <CardContent className="p-6">
            <h2 className="font-display text-lg font-semibold">Teams</h2>
            {user.teamMemberships.length === 0 ? (
              <p className="mt-3 text-sm text-muted-foreground">Not on any team yet.</p>
            ) : (
              <ul className="mt-3 space-y-2">
                {user.teamMemberships.map((m) => (
                  <li key={m.id}>
                    <Link href={`/teams/${m.team.slug}`} className="flex items-center gap-3 rounded-md p-2 hover:bg-secondary">
                      <div className="grid h-8 w-8 place-items-center rounded-md bg-secondary text-xs font-bold">
                        {m.team.name.slice(0, 2).toUpperCase()}
                      </div>
                      <div className="flex-1">
                        <div className="text-sm font-medium">{m.team.name}</div>
                        <div className="text-xs text-muted-foreground">{m.role}</div>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <h2 className="font-display text-lg font-semibold">Captaincy</h2>
            {user.teamsCaptained.length === 0 ? (
              <p className="mt-3 text-sm text-muted-foreground">Not a captain anywhere.</p>
            ) : (
              <ul className="mt-3 space-y-2">
                {user.teamsCaptained.map((t) => (
                  <li key={t.id}>
                    <Link href={`/teams/${t.slug}`} className="flex items-center gap-2 rounded-md p-2 hover:bg-secondary">
                      <Trophy className="h-4 w-4 text-primary" />
                      <span className="text-sm">{t.name}</span>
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
