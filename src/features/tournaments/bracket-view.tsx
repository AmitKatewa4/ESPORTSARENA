import { cn } from "@/lib/utils";

type Match = {
  id: string;
  round: number;
  matchNumber: number;
  sideAName: string | null;
  sideBName: string | null;
  status: string;
  result: { scoreA?: number; scoreB?: number } | null;
};

export function BracketView({ matches }: { matches: Match[] }) {
  const rounds: Record<number, Match[]> = {};
  for (const m of matches) (rounds[m.round] ??= []).push(m);
  const roundKeys = Object.keys(rounds)
    .map(Number)
    .sort((a, b) => a - b);

  return (
    <div className="overflow-x-auto">
      <div className="flex gap-6 min-w-fit">
        {roundKeys.map((r) => (
          <div key={r} className="min-w-[220px] flex-1">
            <div className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {labelForRound(r, roundKeys.length)}
            </div>
            <div className="flex flex-col justify-around gap-3 h-full">
              {rounds[r].map((m) => (
                <MatchCard key={m.id} m={m} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function MatchCard({ m }: { m: Match }) {
  const winner =
    m.result && typeof m.result.scoreA === "number" && typeof m.result.scoreB === "number"
      ? m.result.scoreA > m.result.scoreB
        ? "A"
        : m.result.scoreB > m.result.scoreA
          ? "B"
          : null
      : null;
  return (
    <div
      className={cn(
        "rounded-md border border-border bg-card overflow-hidden",
        m.status === "LIVE" && "ring-2 ring-primary",
      )}
    >
      <div className="border-b border-border px-3 py-2 text-[10px] uppercase tracking-wider text-muted-foreground flex justify-between">
        <span>Match #{m.matchNumber}</span>
        <span className={cn(m.status === "LIVE" && "text-primary font-semibold")}>{m.status.toLowerCase()}</span>
      </div>
      <Side name={m.sideAName} score={m.result?.scoreA} winner={winner === "A"} />
      <div className="h-px bg-border" />
      <Side name={m.sideBName} score={m.result?.scoreB} winner={winner === "B"} />
    </div>
  );
}

function Side({ name, score, winner }: { name: string | null; score: number | undefined; winner: boolean }) {
  return (
    <div className={cn("flex items-center justify-between px-3 py-2 text-sm", winner && "bg-primary/10")}>
      <span className={cn(!name && "text-muted-foreground", winner && "font-semibold")}>{name ?? "TBD"}</span>
      <span className="font-mono">{typeof score === "number" ? score : "—"}</span>
    </div>
  );
}

function labelForRound(round: number, total: number) {
  if (round === total) return "Final";
  if (round === total - 1) return "Semi-final";
  if (round === total - 2) return "Quarter-final";
  return `Round ${round}`;
}
