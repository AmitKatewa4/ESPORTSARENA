"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Check, X } from "lucide-react";

type Reg = { id: string; status: string; label: string };

export function RegistrationsManager({
  tournamentId,
  registrations,
}: {
  tournamentId: string;
  registrations: Reg[];
}) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);

  async function set(id: string, status: "APPROVED" | "REJECTED") {
    setBusy(id);
    await fetch(`/api/tournaments/${tournamentId}/registrations/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    setBusy(null);
    router.refresh();
  }

  if (registrations.length === 0) {
    return <p className="text-sm text-muted-foreground">No registrations yet.</p>;
  }

  return (
    <ul className="space-y-2">
      {registrations.map((r) => (
        <li key={r.id} className="flex items-center justify-between gap-2 text-sm">
          <span className="truncate">{r.label}</span>
          {r.status === "PENDING" ? (
            <div className="flex gap-1">
              <Button size="sm" variant="outline" disabled={busy === r.id} onClick={() => set(r.id, "APPROVED")}>
                <Check className="h-3 w-3" />
              </Button>
              <Button size="sm" variant="ghost" disabled={busy === r.id} onClick={() => set(r.id, "REJECTED")}>
                <X className="h-3 w-3" />
              </Button>
            </div>
          ) : (
            <Badge variant={r.status === "APPROVED" ? "default" : "outline"}>{r.status.toLowerCase()}</Badge>
          )}
        </li>
      ))}
    </ul>
  );
}
