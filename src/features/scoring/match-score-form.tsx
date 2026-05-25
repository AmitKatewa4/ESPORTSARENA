"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type StatField = { key: string; label: string; type: string };

export function MatchScoreForm({
  matchId,
  sideALabel,
  sideBLabel,
  statFields,
  initial,
  status,
}: {
  matchId: string;
  sideALabel: string;
  sideBLabel: string;
  statFields: StatField[];
  initial?: { scoreA?: number; scoreB?: number; stats?: Record<string, Record<string, number>> };
  status: string;
}) {
  const router = useRouter();
  const [scoreA, setScoreA] = useState<number>(initial?.scoreA ?? 0);
  const [scoreB, setScoreB] = useState<number>(initial?.scoreB ?? 0);
  const [statsA, setStatsA] = useState<Record<string, number>>(initial?.stats?.A ?? {});
  const [statsB, setStatsB] = useState<Record<string, number>>(initial?.stats?.B ?? {});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save(finalize: boolean) {
    setBusy(true);
    setError(null);
    const res = await fetch(`/api/matches/${matchId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        scoreA,
        scoreB,
        stats: { A: statsA, B: statsB },
        finalize,
      }),
    });
    setBusy(false);
    if (!res.ok) {
      setError((await res.json()).error?.toString() ?? "Failed");
      return;
    }
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-6">
        <SideEditor
          label={sideALabel}
          score={scoreA}
          setScore={setScoreA}
          stats={statsA}
          setStats={setStatsA}
          fields={statFields}
        />
        <SideEditor
          label={sideBLabel}
          score={scoreB}
          setScore={setScoreB}
          stats={statsB}
          setStats={setStatsB}
          fields={statFields}
        />
      </div>

      {error && <div className="rounded-md bg-destructive/15 p-3 text-sm text-destructive">{error}</div>}

      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={() => save(false)} disabled={busy}>
          {busy ? "Saving…" : "Save draft (Live)"}
        </Button>
        <Button onClick={() => save(true)} disabled={busy || status === "COMPLETED"}>
          {busy ? "Saving…" : "Submit final"}
        </Button>
      </div>
    </div>
  );
}

function SideEditor({
  label,
  score,
  setScore,
  stats,
  setStats,
  fields,
}: {
  label: string;
  score: number;
  setScore: (n: number) => void;
  stats: Record<string, number>;
  setStats: (s: Record<string, number>) => void;
  fields: StatField[];
}) {
  return (
    <div className="space-y-3 rounded-md border border-border p-4">
      <div className="font-display text-lg font-semibold">{label}</div>
      <div className="space-y-1.5">
        <Label>Score</Label>
        <Input type="number" value={score} onChange={(e) => setScore(parseInt(e.target.value) || 0)} />
      </div>
      <div className="border-t border-border pt-3 space-y-2">
        {fields.map((f) => (
          <div key={f.key} className="space-y-1">
            <Label className="text-xs">{f.label}</Label>
            <Input
              type={f.type === "string" ? "text" : "number"}
              value={stats[f.key] ?? ""}
              onChange={(e) =>
                setStats({
                  ...stats,
                  [f.key]: f.type === "string" ? (e.target.value as unknown as number) : parseFloat(e.target.value) || 0,
                })
              }
            />
          </div>
        ))}
      </div>
    </div>
  );
}
