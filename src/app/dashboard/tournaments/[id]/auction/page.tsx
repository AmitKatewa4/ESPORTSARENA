import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getSession } from "@/server/auth";
import { prisma } from "@/server/db";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AuctionSetupForm } from "@/features/auction/auction-setup-form";
import { formatCompactInr } from "@/lib/utils";
import { Gavel } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function ManageAuctionPage({ params }: { params: { id: string } }) {
  const session = await getSession();
  if (!session?.user) redirect("/auth/sign-in");

  const t = await prisma.tournament.findUnique({
    where: { id: params.id },
    include: {
      auction: {
        include: {
          players: { include: { player: true }, orderBy: { orderIndex: "asc" } },
          budgets: { include: { team: true } },
        },
      },
      registrations: { where: { status: "APPROVED" }, include: { team: true } },
    },
  });
  if (!t) notFound();
  if (t.organizerId !== session.user.id && session.user.role !== "ADMIN") redirect("/dashboard");

  if (!t.auction) {
    return (
      <div className="container max-w-2xl py-10">
        <Card>
          <CardHeader>
            <CardTitle>Set up auction</CardTitle>
          </CardHeader>
          <CardContent>
            <AuctionSetupForm tournamentId={t.id} />
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container py-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-bold flex items-center gap-2">
          <Gavel className="h-6 w-6 text-primary" /> Auction — {t.name}
        </h1>
        <Button asChild>
          <Link href={`/tournaments/${t.slug}/auction`}>Open live room →</Link>
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardContent className="p-6">
            <h3 className="mb-4 font-display text-lg font-semibold">
              Player pool ({t.auction.players.length})
            </h3>
            <ul className="max-h-96 overflow-y-auto divide-y divide-border">
              {t.auction.players.map((p) => (
                <li key={p.id} className="flex items-center justify-between py-2 text-sm">
                  <div>
                    <div className="font-medium">{p.player.name ?? p.player.handle}</div>
                    <div className="text-xs text-muted-foreground">
                      {p.category} · base {formatCompactInr(p.basePrice)}
                    </div>
                  </div>
                  <span className="text-xs text-muted-foreground">{p.status.toLowerCase()}</span>
                </li>
              ))}
              {t.auction.players.length === 0 && (
                <li className="py-4 text-sm text-muted-foreground">No players in the pool yet.</li>
              )}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <h3 className="mb-4 font-display text-lg font-semibold">
              Team budgets ({t.auction.budgets.length})
            </h3>
            <ul className="divide-y divide-border">
              {t.auction.budgets.map((b) => (
                <li key={b.id} className="flex items-center justify-between py-2 text-sm">
                  <span className="font-medium">{b.team.name}</span>
                  <span className="font-mono">
                    {formatCompactInr(b.budgetRemaining)} / {formatCompactInr(b.budgetTotal)}
                  </span>
                </li>
              ))}
              {t.auction.budgets.length === 0 && (
                <li className="py-4 text-sm text-muted-foreground">No teams enrolled.</li>
              )}
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
