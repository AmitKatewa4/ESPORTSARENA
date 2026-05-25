"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type GameOption = { id: string; name: string; slug: string };

export function TournamentForm({ games, defaultGameId }: { games: GameOption[]; defaultGameId?: string }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [gameId, setGameId] = useState(defaultGameId ?? games[0]?.id ?? "");
  const [description, setDescription] = useState("");
  const [rulesMd, setRulesMd] = useState("");
  const [entryMode, setEntryMode] = useState<"TEAM" | "SOLO">("TEAM");
  const [structure, setStructure] = useState("SINGLE_ELIM");
  const [slots, setSlots] = useState(16);
  const [startsAt, setStartsAt] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        setError(null);
        setBusy(true);
        const res = await fetch("/api/tournaments", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name,
            gameId,
            description,
            rulesMd,
            entryMode,
            structure,
            slots,
            startsAt: startsAt ? new Date(startsAt).toISOString() : undefined,
          }),
        });
        setBusy(false);
        if (!res.ok) {
          setError((await res.json()).error?.toString() ?? "Failed");
          return;
        }
        const { tournament } = await res.json();
        router.push(`/dashboard/tournaments/${tournament.id}`);
      }}
      className="space-y-4"
    >
      <div className="space-y-1.5">
        <Label>Tournament name</Label>
        <Input value={name} onChange={(e) => setName(e.target.value)} required placeholder="Summer FC 26 Cup" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label>Game</Label>
          <select
            className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
            value={gameId}
            onChange={(e) => setGameId(e.target.value)}
            required
          >
            {games.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1.5">
          <Label>Entry mode</Label>
          <select
            className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
            value={entryMode}
            onChange={(e) => setEntryMode(e.target.value as "TEAM" | "SOLO")}
          >
            <option value="TEAM">Teams</option>
            <option value="SOLO">Solo players</option>
          </select>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label>Structure</Label>
          <select
            className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
            value={structure}
            onChange={(e) => setStructure(e.target.value)}
          >
            <option value="SINGLE_ELIM">Single Elimination</option>
            <option value="DOUBLE_ELIM">Double Elimination</option>
            <option value="ROUND_ROBIN">Round Robin</option>
            <option value="SWISS">Swiss</option>
            <option value="GROUPS_KNOCKOUT">Groups → Knockout</option>
          </select>
        </div>
        <div className="space-y-1.5">
          <Label>Slots</Label>
          <Input
            type="number"
            min={2}
            max={256}
            value={slots}
            onChange={(e) => setSlots(parseInt(e.target.value) || 2)}
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label>Starts at</Label>
        <Input type="datetime-local" value={startsAt} onChange={(e) => setStartsAt(e.target.value)} />
      </div>

      <div className="space-y-1.5">
        <Label>Description</Label>
        <Textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} />
      </div>
      <div className="space-y-1.5">
        <Label>Rules (markdown)</Label>
        <Textarea value={rulesMd} onChange={(e) => setRulesMd(e.target.value)} rows={6} />
      </div>

      {error && <div className="rounded-md bg-destructive/15 p-3 text-sm text-destructive">{error}</div>}

      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Cancel
        </Button>
        <Button type="submit" disabled={busy}>
          {busy ? "Creating…" : "Create tournament"}
        </Button>
      </div>
    </form>
  );
}
