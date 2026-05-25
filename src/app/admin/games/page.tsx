import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/server/auth";
import { prisma } from "@/server/db";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminGamesPage() {
  const session = await getSession();
  if (!session?.user || session.user.role !== "ADMIN") redirect("/");

  const games = await prisma.game.findMany({ orderBy: { name: "asc" } });

  return (
    <div className="container py-10">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold">Games catalog</h1>
          <p className="mt-2 text-muted-foreground">
            Add, edit, and activate esports titles. Each title carries its own stat schema.
          </p>
        </div>
        <Button asChild>
          <Link href="/admin/games/new">
            <Plus className="h-4 w-4" /> Add game
          </Link>
        </Button>
      </div>

      <div className="space-y-3">
        {games.map((g) => {
          const fields = (g.statSchema as { fields?: { label: string }[] }).fields ?? [];
          return (
            <Card key={g.id}>
              <CardContent className="p-5 flex flex-wrap items-center gap-4">
                <div>
                  <div className="font-display text-lg font-semibold">{g.name}</div>
                  <div className="text-xs text-muted-foreground">/{g.slug}</div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {fields.slice(0, 4).map((f) => (
                    <Badge key={f.label} variant="secondary">
                      {f.label}
                    </Badge>
                  ))}
                  {fields.length > 4 && <Badge variant="outline">+{fields.length - 4}</Badge>}
                </div>
                <div className="ml-auto flex items-center gap-2">
                  <Badge variant={g.isActive ? "default" : "outline"}>{g.isActive ? "Active" : "Disabled"}</Badge>
                  <Button asChild variant="outline" size="sm">
                    <Link href={`/admin/games/${g.slug}`}>Edit</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
