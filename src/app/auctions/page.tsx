import Link from "next/link";
import { prisma } from "@/server/db";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Gavel } from "lucide-react";

export const metadata = { title: "Auctions" };
export const revalidate = 30;

export default async function AuctionsPage() {
  const auctions = await prisma.auction.findMany({
    where: { tournament: { isPublic: true } },
    include: { tournament: { include: { game: true } }, _count: { select: { players: true, budgets: true } } },
    orderBy: { createdAt: "desc" },
    take: 40,
  });
  return (
    <div className="container py-10">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold">Auctions</h1>
        <p className="mt-2 text-muted-foreground">IPL-style virtual auctions running across tournaments.</p>
      </div>

      {auctions.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center text-muted-foreground">
            <Gavel className="mx-auto mb-3 h-8 w-8" />
            No auctions yet. Tournament organizers can set one up from their dashboard.
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {auctions.map((a) => (
            <Link key={a.id} href={`/tournaments/${a.tournament.slug}/auction`}>
              <Card className="hover:border-primary/40">
                <CardContent className="p-5">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <Badge variant="secondary">{a.tournament.game.name}</Badge>
                    <Badge variant={a.status === "LIVE" ? "live" : "outline"}>{a.status.toLowerCase()}</Badge>
                  </div>
                  <h3 className="font-display text-lg font-semibold">{a.tournament.name}</h3>
                  <div className="mt-2 flex gap-4 text-xs text-muted-foreground">
                    <span>{a._count.players} players</span>
                    <span>{a._count.budgets} teams</span>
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
