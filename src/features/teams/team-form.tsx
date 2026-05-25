"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { slugify } from "@/lib/utils";

export function TeamForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [region, setRegion] = useState("");
  const [isRecruiting, setIsRecruiting] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        setError(null);
        setBusy(true);
        const res = await fetch("/api/teams", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, slug: slug || slugify(name), region, isRecruiting }),
        });
        setBusy(false);
        if (!res.ok) {
          setError((await res.json()).error?.toString() ?? "Failed");
          return;
        }
        const { team } = await res.json();
        router.push(`/teams/${team.slug}`);
      }}
      className="space-y-4"
    >
      <div className="space-y-1.5">
        <Label>Team name</Label>
        <Input value={name} onChange={(e) => setName(e.target.value)} required placeholder="Mumbai Mavericks" />
      </div>
      <div className="space-y-1.5">
        <Label>Slug</Label>
        <Input value={slug} onChange={(e) => setSlug(e.target.value)} placeholder={slugify(name) || "auto"} />
      </div>
      <div className="space-y-1.5">
        <Label>Region</Label>
        <Input value={region} onChange={(e) => setRegion(e.target.value)} placeholder="IN-West" />
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={isRecruiting} onChange={(e) => setIsRecruiting(e.target.checked)} />
        Open to new players (recruiting)
      </label>
      {error && <div className="rounded-md bg-destructive/15 p-3 text-sm text-destructive">{error}</div>}
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Cancel
        </Button>
        <Button type="submit" disabled={busy}>
          {busy ? "Creating…" : "Create team"}
        </Button>
      </div>
    </form>
  );
}
