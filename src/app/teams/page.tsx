import Link from "next/link";
import { prisma } from "@/server/db";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Plus, Users } from "lucide-react";

export const metadata = { title: "Teams" };
export const revalidate = 60;

export default async function TeamsPage() {
  const teams = await prisma.team.findMany({
    orderBy: { createdAt: "desc" },
    take: 60,
    include: { _count: { select: { members: true } }, captain: true },
  });

  return (
    <div className="container py-10">
      <div className="mb-8 flex items-end justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold">Teams</h1>
          <p className="mt-2 text-muted-foreground">Browse rosters, recruit, or start your own.</p>
        </div>
        <Button asChild>
          <Link href="/teams/new">
            <Plus className="h-4 w-4" /> Create team
          </Link>
        </Button>
      </div>

      {teams.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center text-muted-foreground">
            <Users className="mx-auto mb-3 h-8 w-8" />
            No teams yet. Be the first to{" "}
            <Link href="/teams/new" className="text-primary underline">
              start one
            </Link>
            .
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {teams.map((t) => (
            <Link key={t.id} href={`/teams/${t.slug}`}>
              <Card className="hover:border-primary/40">
                <CardContent className="p-5 flex items-center gap-4">
                  <div className="grid h-12 w-12 place-items-center rounded-md bg-secondary font-bold">
                    {t.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-display text-base font-semibold">{t.name}</div>
                    <div className="truncate text-xs text-muted-foreground">
                      Captain · {t.captain.handle ?? t.captain.name}
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <Badge variant="secondary">{t._count.members + 1} players</Badge>
                    {t.isRecruiting && <Badge variant="accent">Recruiting</Badge>}
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
