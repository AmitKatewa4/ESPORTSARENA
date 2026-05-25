"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function AuctionSetupForm({ tournamentId }: { tournamentId: string }) {
  const router = useRouter();
  const [defaultBudget, setDefaultBudget] = useState(100_000_000); // 10 Cr
  const [bidIncrement, setBidIncrement] = useState(500_000); // 5 L
  const [bidTimerSeconds, setBidTimerSeconds] = useState(10);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        setError(null);
        const res = await fetch(`/api/tournaments/${tournamentId}/auction`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ defaultBudget, bidIncrement, bidTimerSeconds }),
        });
        setBusy(false);
        if (!res.ok) {
          setError((await res.json()).error ?? "Failed");
          return;
        }
        router.refresh();
      }}
      className="space-y-4"
    >
      <p className="text-sm text-muted-foreground">
        Creates a virtual-currency auction tied to this tournament. Approved teams are auto-enrolled and
        every approved solo player is added to the pool with the base price you choose.
      </p>
      <div className="space-y-1.5">
        <Label>Team budget (virtual ₹)</Label>
        <Input
          type="number"
          value={defaultBudget}
          onChange={(e) => setDefaultBudget(parseInt(e.target.value) || 0)}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label>Bid increment (₹)</Label>
          <Input
            type="number"
            value={bidIncrement}
            onChange={(e) => setBidIncrement(parseInt(e.target.value) || 0)}
          />
        </div>
        <div className="space-y-1.5">
          <Label>Bid timer (seconds)</Label>
          <Input
            type="number"
            value={bidTimerSeconds}
            onChange={(e) => setBidTimerSeconds(parseInt(e.target.value) || 10)}
          />
        </div>
      </div>
      {error && <div className="rounded-md bg-destructive/15 p-3 text-sm text-destructive">{error}</div>}
      <Button type="submit" disabled={busy} className="w-full">
        {busy ? "Creating…" : "Create auction"}
      </Button>
    </form>
  );
}
