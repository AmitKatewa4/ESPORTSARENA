"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";

export function RegisterButton({
  tournamentId,
  entryMode,
  status,
}: {
  tournamentId: string;
  entryMode: "TEAM" | "SOLO";
  status: string;
}) {
  const { data: session } = useSession();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  if (status !== "OPEN_REGISTRATION") {
    return (
      <Button disabled variant="outline">
        Registration closed
      </Button>
    );
  }

  if (!session?.user) {
    return (
      <Button onClick={() => router.push("/auth/sign-in")}>Sign in to register</Button>
    );
  }

  async function go() {
    setBusy(true);
    setMsg(null);
    const res = await fetch(`/api/tournaments/${tournamentId}/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ entryMode }),
    });
    setBusy(false);
    const data = await res.json();
    if (!res.ok) {
      setMsg(data.error ?? "Failed to register");
      return;
    }
    setMsg("Registration submitted — awaiting organizer approval.");
    router.refresh();
  }

  return (
    <div className="flex flex-col items-end gap-1.5">
      <Button onClick={go} disabled={busy}>
        {busy ? "Submitting…" : entryMode === "TEAM" ? "Register team" : "Register"}
      </Button>
      {msg && <p className="text-xs text-muted-foreground">{msg}</p>}
    </div>
  );
}
