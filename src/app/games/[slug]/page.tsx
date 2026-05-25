import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/server/db";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Gamepad2, Trophy, ArrowRight } from "lucide-react";

export const revalidate = 60;

export async function generateMetadata({ params }: { params: { slug: string } }) {
  const game = await prisma.game.findUnique({ where: { slug: params.slug } });
  return { title: game?.name ?? "Game" };
}

export default async function GameDetailPage({ params }: { params: { slug: string } }) {
  const game = await prisma.game.findUnique({
    where: { slug: params.slug },
    include: {
      tournaments: {
        where: { isPublic: true, status: { not: "DRAFT" } },
        orderBy: { startsAt: "desc" },
        take: 12,
      },
    },
  });
  if (!game) notFound();

  const schema = game.statSchema as { fields?: { key: string; label: string; type: string }[] };
  const formats = game.formatCatalog as { modes?: string[]; structures?: string[] };

  return (
    <div className="container py-10">
      <div className="mb-10 flex flex-wrap items-start gap-6">
        <div className="grid h-20 w-20 place-items-center rounded-xl bg-primary/15 text-primary">
          <Gamepad2 className="h-10 w-10" />
        </div>
        <div className="flex-1 min-w-0">
          <h1 className="font-display text-3xl font-bold md:text-4xl">{game.name}</h1>
          <p className="mt-2 max-w-2xl text-muted-foreground">{game.description}</p>
        </div>
        <Button asChild>
          <Link href={`/dashboard/tournaments/new?game=${game.slug}`}>
            Host a {game.name} tournament <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card>
          <CardContent className="p-6">
            <h3 className="font-display text-lg font-semibold">Tracked stats</h3>
            <p className="text-sm text-muted-foreground">Per-match fields scorers capture.</p>
            <ul className="mt-4 space-y-2 text-sm">
              {(schema.fields ?? []).map((f) => (
                <li key={f.key} className="flex justify-between border-b border-border pb-2 last:border-0">
                  <span>{f.label}</span>
                  <span className="text-muted-foreground">{f.type}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <h3 className="font-display text-lg font-semibold">Supported modes</h3>
            <div className="mt-4 flex flex-wrap gap-2">
              {(formats.modes ?? []).map((m) => (
                <Badge key={m} variant="secondary">
                  {m}
                </Badge>
              ))}
            </div>
            <h3 className="mt-6 font-display text-lg font-semibold">Tournament structures</h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {(formats.structures ?? []).map((s) => (
                <Badge key={s} variant="outline">
                  {s}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-1">
          <CardContent className="p-6">
            <h3 className="font-display text-lg font-semibold">Status</h3>
            <dl className="mt-4 space-y-3 text-sm">
              <Row label="Tournaments" value={game.tournaments.length.toString()} />
              <Row label="Active" value={game.isActive ? "Yes" : "No"} />
              <Row label="Added" value={new Date(game.createdAt).toLocaleDateString()} />
            </dl>
          </CardContent>
        </Card>
      </div>

      <div className="mt-12">
        <div className="mb-4 flex items-end justify-between">
          <h2 className="font-display text-2xl font-bold">Recent tournaments</h2>
          <Link href={`/tournaments?game=${game.slug}`} className="text-sm text-primary">
            View all →
          </Link>
        </div>
        {game.tournaments.length === 0 ? (
          <Card>
            <CardContent className="p-10 text-center text-muted-foreground">
              <Trophy className="mx-auto mb-3 h-8 w-8" />
              No public tournaments yet for {game.name}.
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {game.tournaments.map((t) => (
              <Link key={t.id} href={`/tournaments/${t.slug}`}>
                <Card className="h-full hover:border-primary/40">
                  <CardContent className="p-5">
                    <Badge variant="secondary">{t.status.replace(/_/g, " ")}</Badge>
                    <h3 className="mt-2 font-display text-lg font-semibold">{t.name}</h3>
                    <div className="mt-1 text-xs text-muted-foreground">
                      {t.slots} slots · {t.structure.replace(/_/g, "-").toLowerCase()}
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="font-medium">{value}</dd>
    </div>
  );
}
