"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Zap } from "lucide-react";

export function BracketControls({
  tournamentId,
  approvedCount,
  generated,
}: {
  tournamentId: string;
  approvedCount: number;
  generated: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  async function generate() {
    setBusy(true);
    setMsg(null);
    const res = await fetch(`/api/tournaments/${tournamentId}/bracket`, { method: "POST" });
    setBusy(false);
    if (!res.ok) {
      setMsg((await res.json()).error ?? "Failed");
      return;
    }
    router.refresh();
  }

  return (
    <div className="space-y-3">
      <div className="text-sm text-muted-foreground">
        {approvedCount} approved {approvedCount === 1 ? "entry" : "entries"}.
      </div>
      <Button onClick={generate} disabled={busy || approvedCount < 2} className="w-full">
        <Zap className="h-4 w-4" />
        {busy ? "Generating…" : generated ? "Regenerate bracket" : "Generate bracket"}
      </Button>
      {msg && <p className="text-xs text-destructive">{msg}</p>}
    </div>
  );
}
