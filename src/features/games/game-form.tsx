"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Trash2 } from "lucide-react";
import { slugify } from "@/lib/utils";

type Field = { key: string; label: string; type: "int" | "decimal" | "string" };

export function GameForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [fields, setFields] = useState<Field[]>([{ key: "kills", label: "Kills", type: "int" }]);
  const [modes, setModes] = useState("1v1, 5v5");
  const [structures, setStructures] = useState("single-elim, double-elim, round-robin");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        setError(null);
        setBusy(true);
        const res = await fetch("/api/admin/games", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name,
            slug: slug || slugify(name),
            description,
            statSchema: { fields },
            formatCatalog: {
              modes: modes.split(",").map((s) => s.trim()).filter(Boolean),
              structures: structures.split(",").map((s) => s.trim()).filter(Boolean),
            },
          }),
        });
        setBusy(false);
        if (!res.ok) {
          setError((await res.json()).error ?? "Failed");
          return;
        }
        router.push("/admin/games");
        router.refresh();
      }}
      className="space-y-6"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Name">
          <Input value={name} onChange={(e) => setName(e.target.value)} required placeholder="EA Sports FC 26" />
        </Field>
        <Field label="Slug">
          <Input value={slug} onChange={(e) => setSlug(e.target.value)} placeholder={slugify(name) || "auto-generated"} />
        </Field>
      </div>
      <Field label="Description">
        <Textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} />
      </Field>

      <div>
        <div className="mb-2 flex items-center justify-between">
          <Label>Stat fields</Label>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => setFields((f) => [...f, { key: "", label: "", type: "int" }])}
          >
            <Plus className="h-4 w-4" /> Add field
          </Button>
        </div>
        <div className="space-y-2">
          {fields.map((f, i) => (
            <div key={i} className="grid grid-cols-[1fr_1fr_120px_auto] gap-2">
              <Input
                placeholder="key (e.g. kills)"
                value={f.key}
                onChange={(e) =>
                  setFields((arr) => arr.map((x, idx) => (idx === i ? { ...x, key: e.target.value } : x)))
                }
              />
              <Input
                placeholder="Label (e.g. Kills)"
                value={f.label}
                onChange={(e) =>
                  setFields((arr) => arr.map((x, idx) => (idx === i ? { ...x, label: e.target.value } : x)))
                }
              />
              <select
                className="h-10 rounded-md border border-input bg-background px-2 text-sm"
                value={f.type}
                onChange={(e) =>
                  setFields((arr) =>
                    arr.map((x, idx) => (idx === i ? { ...x, type: e.target.value as Field["type"] } : x)),
                  )
                }
              >
                <option value="int">int</option>
                <option value="decimal">decimal</option>
                <option value="string">string</option>
              </select>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setFields((arr) => arr.filter((_, idx) => idx !== i))}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Modes (comma separated)">
          <Input value={modes} onChange={(e) => setModes(e.target.value)} />
        </Field>
        <Field label="Structures (comma separated)">
          <Input value={structures} onChange={(e) => setStructures(e.target.value)} />
        </Field>
      </div>

      {error && <div className="rounded-md bg-destructive/15 p-3 text-sm text-destructive">{error}</div>}

      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Cancel
        </Button>
        <Button type="submit" disabled={busy}>
          {busy ? "Saving…" : "Create game"}
        </Button>
      </div>
    </form>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      {children}
    </div>
  );
}
