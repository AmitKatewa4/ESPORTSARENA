import Link from "next/link";
import type { Metadata } from "next";
import { prisma } from "@/server/db";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Gamepad2 } from "lucide-react";

export const metadata: Metadata = {
  title: "Games",
  description: "Esports titles supported on Esports Arena.",
};

export const revalidate = 120;

export default async function GamesPage() {
  const games = await prisma.game.findMany({
    where: { isActive: true },
    orderBy: { name: "asc" },
    include: { _count: { select: { tournaments: true } } },
  });

  return (
    <div className="container py-10">
      <div className="mb-8 flex items-end justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold md:text-4xl">Games</h1>
          <p className="mt-2 text-muted-foreground">Every supported esports title and its tournaments.</p>
        </div>
        <Badge variant="outline">{games.length} active</Badge>
      </div>

      {games.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center text-muted-foreground">
            <Gamepad2 className="mx-auto mb-3 h-8 w-8" />
            No games yet. An admin can add titles from{" "}
            <Link href="/admin/games" className="text-primary underline">
              the admin console
            </Link>
            .
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {games.map((g) => (
            <Link key={g.id} href={`/games/${g.slug}`}>
              <Card className="h-full transition-colors hover:border-primary/50">
                <CardContent className="p-6">
                  <div className="mb-3 grid h-12 w-12 place-items-center rounded-lg bg-primary/15 text-primary">
                    <Gamepad2 className="h-6 w-6" />
                  </div>
                  <h3 className="font-display text-lg font-semibold">{g.name}</h3>
                  <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{g.description}</p>
                  <div className="mt-4 flex items-center gap-2">
                    <Badge variant="secondary">{g._count.tournaments} tournaments</Badge>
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
