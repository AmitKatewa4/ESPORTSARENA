"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatCompactInr } from "@/lib/utils";
import { getSupabase } from "@/lib/realtime";
import { Gavel, Pause, Play, SkipForward } from "lucide-react";

type Player = {
  id: string;
  playerUserId: string;
  name: string;
  handle: string | null;
  category: string;
  basePrice: number;
  status: string;
  soldPrice: number | null;
  soldTeamName: string | null;
};

type Budget = {
  teamId: string;
  teamName: string;
  budgetTotal: number;
  budgetRemaining: number;
};

type AuctionState = {
  id: string;
  status: string;
  currentPlayerId: string | null;
  currentBid: number | null;
  currentTeamId: string | null;
  timerEndsAt: string | null;
  bidIncrement: number;
};

export function AuctionRoom({
  tournament,
  auction: initialAuction,
  players: initialPlayers,
  budgets: initialBudgets,
  viewerUserId,
  isAuctioneer,
}: {
  tournament: { id: string; slug: string; name: string };
  auction: AuctionState;
  players: Player[];
  budgets: Budget[];
  viewerUserId: string | null;
  isAuctioneer: boolean;
}) {
  const router = useRouter();
  const [auction] = useState(initialAuction);
  const [players] = useState(initialPlayers);
  const [budgets] = useState(initialBudgets);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(t);
  }, []);

  // Realtime subscription
  useEffect(() => {
    const supabase = getSupabase();
    if (!supabase) return;
    const channel = supabase.channel(`auction:${auction.id}`);
    channel
      .on("broadcast", { event: "tick" }, () => router.refresh())
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [auction.id, router]);

  const currentPlayer = useMemo(
    () => players.find((p) => p.id === auction.currentPlayerId) ?? null,
    [players, auction.currentPlayerId],
  );

  const timerLeft = useMemo(() => {
    if (!auction.timerEndsAt) return null;
    const ms = new Date(auction.timerEndsAt).getTime() - now;
    return Math.max(0, Math.ceil(ms / 1000));
  }, [auction.timerEndsAt, now]);

  return (
    <div className="container py-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold md:text-3xl flex items-center gap-2">
            <Gavel className="h-7 w-7 text-primary" /> {tournament.name} · Auction
          </h1>
          <div className="mt-1 text-sm text-muted-foreground">Status: {auction.status.toLowerCase()}</div>
        </div>
        {isAuctioneer && <AuctioneerControls auctionId={auction.id} status={auction.status} onMutate={() => router.refresh()} />}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <Card>
            <CardContent className="p-6">
              {currentPlayer ? (
                <div>
                  <Badge variant="accent" className="mb-2">{currentPlayer.category}</Badge>
                  <h2 className="font-display text-3xl font-bold">{currentPlayer.name}</h2>
                  {currentPlayer.handle && <div className="text-sm text-muted-foreground">@{currentPlayer.handle}</div>}
                  <div className="mt-6 grid grid-cols-2 gap-6">
                    <div>
                      <div className="text-xs uppercase tracking-wider text-muted-foreground">Base price</div>
                      <div className="mt-1 font-display text-2xl font-bold">
                        {formatCompactInr(currentPlayer.basePrice)}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs uppercase tracking-wider text-muted-foreground">Current bid</div>
                      <div className="mt-1 font-display text-2xl font-bold text-primary">
                        {auction.currentBid ? formatCompactInr(auction.currentBid) : "—"}
                      </div>
                      {auction.currentTeamId && (
                        <div className="mt-1 text-xs text-muted-foreground">
                          by {budgets.find((b) => b.teamId === auction.currentTeamId)?.teamName ?? "—"}
                        </div>
                      )}
                    </div>
                  </div>
                  {timerLeft !== null && (
                    <div className="mt-6">
                      <div className="mb-2 flex justify-between text-xs">
                        <span className="text-muted-foreground">Bid timer</span>
                        <span className="font-mono font-bold text-destructive">
                          00:{timerLeft.toString().padStart(2, "0")}
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-secondary overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-primary to-accent transition-[width] duration-300 rounded-full"
                          style={{ width: `${Math.min(100, (timerLeft / 10) * 100)}%` }}
                        />
                      </div>
                    </div>
                  )}
                  {viewerUserId && auction.status === "LIVE" && (
                    <BidButtons auctionId={auction.id} increment={auction.bidIncrement} onMutate={() => router.refresh()} />
                  )}
                </div>
              ) : (
                <div className="py-12 text-center text-muted-foreground">
                  No player on the block. {isAuctioneer ? "Start the auction or skip to the next player." : "Waiting for auctioneer…"}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <h3 className="mb-4 font-display text-lg font-semibold">Player pool</h3>
              <div className="grid gap-2 sm:grid-cols-2">
                {players.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between rounded-md border border-border bg-card px-3 py-2 text-sm"
                  >
                    <div className="min-w-0">
                      <div className="truncate font-medium">{p.name}</div>
                      <div className="text-xs text-muted-foreground">
                        {p.category} · base {formatCompactInr(p.basePrice)}
                      </div>
                    </div>
                    {p.status === "SOLD" ? (
                      <Badge>{p.soldTeamName} · {formatCompactInr(p.soldPrice ?? 0)}</Badge>
                    ) : p.status === "UNSOLD" ? (
                      <Badge variant="outline">Unsold</Badge>
                    ) : p.status === "ON_BLOCK" ? (
                      <Badge variant="live">On block</Badge>
                    ) : (
                      <Badge variant="secondary">Pool</Badge>
                    )}
                  </div>
                ))}
                {players.length === 0 && (
                  <div className="col-span-2 text-sm text-muted-foreground">No players in this auction yet.</div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <aside className="space-y-4">
          <Card>
            <CardContent className="p-6">
              <h3 className="mb-4 font-display text-lg font-semibold">Teams & budgets</h3>
              <ul className="space-y-3">
                {budgets.map((b) => (
                  <li key={b.teamId}>
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium">{b.teamName}</span>
                      <span className="font-mono">{formatCompactInr(b.budgetRemaining)}</span>
                    </div>
                    <div className="mt-1.5 h-1.5 rounded-full bg-secondary overflow-hidden">
                      <div
                        className="h-full bg-primary"
                        style={{ width: `${(b.budgetRemaining / b.budgetTotal) * 100}%` }}
                      />
                    </div>
                  </li>
                ))}
                {budgets.length === 0 && (
                  <li className="text-sm text-muted-foreground">No teams enrolled yet.</li>
                )}
              </ul>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}

function BidButtons({
  auctionId,
  increment,
  onMutate,
}: {
  auctionId: string;
  increment: number;
  onMutate: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function bid(multi: number) {
    setBusy(true);
    setErr(null);
    const res = await fetch(`/api/auctions/${auctionId}/bid`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ incrementMultiplier: multi }),
    });
    setBusy(false);
    if (!res.ok) setErr((await res.json()).error ?? "Bid rejected");
    else onMutate();
  }

  return (
    <div className="mt-6 space-y-2">
      <div className="grid grid-cols-3 gap-2">
        <Button disabled={busy} onClick={() => bid(1)}>
          +{formatCompactInr(increment)}
        </Button>
        <Button disabled={busy} variant="outline" onClick={() => bid(2)}>
          +{formatCompactInr(increment * 2)}
        </Button>
        <Button disabled={busy} variant="outline" onClick={() => bid(5)}>
          +{formatCompactInr(increment * 5)}
        </Button>
      </div>
      {err && <p className="text-xs text-destructive">{err}</p>}
    </div>
  );
}

function AuctioneerControls({
  auctionId,
  status,
  onMutate,
}: {
  auctionId: string;
  status: string;
  onMutate: () => void;
}) {
  const [busy, setBusy] = useState<string | null>(null);
  async function act(kind: "start" | "pause" | "resume" | "next" | "sell") {
    setBusy(kind);
    await fetch(`/api/auctions/${auctionId}/${kind}`, { method: "POST" });
    setBusy(null);
    onMutate();
  }
  return (
    <div className="flex flex-wrap gap-2">
      {status === "DRAFT" && (
        <Button disabled={!!busy} onClick={() => act("start")}>
          <Play className="h-4 w-4" /> Start auction
        </Button>
      )}
      {status === "LIVE" && (
        <>
          <Button disabled={!!busy} variant="outline" onClick={() => act("next")}>
            <SkipForward className="h-4 w-4" /> Next player
          </Button>
          <Button disabled={!!busy} variant="outline" onClick={() => act("sell")}>
            <Gavel className="h-4 w-4" /> Sold / Mark
          </Button>
          <Button disabled={!!busy} variant="ghost" onClick={() => act("pause")}>
            <Pause className="h-4 w-4" /> Pause
          </Button>
        </>
      )}
      {status === "PAUSED" && (
        <Button disabled={!!busy} onClick={() => act("resume")}>
          <Play className="h-4 w-4" /> Resume
        </Button>
      )}
    </div>
  );
}
