import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/server/auth";
import { prisma } from "@/server/db";
import { Card, CardContent } from "@/components/ui/card";
import { Gamepad2, Users, Trophy, Flag } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await getSession();
  if (!session?.user) redirect("/auth/sign-in");
  if (session.user.role !== "ADMIN") redirect("/");

  const [users, games, tournaments, disputes] = await Promise.all([
    prisma.user.count(),
    prisma.game.count(),
    prisma.tournament.count(),
    prisma.dispute.count({ where: { status: { in: ["OPEN", "UNDER_REVIEW"] } } }),
  ]);

  const tiles = [
    { href: "/admin/games", icon: Gamepad2, label: "Games", value: games },
    { href: "/admin/users", icon: Users, label: "Users", value: users },
    { href: "/admin/tournaments", icon: Trophy, label: "Tournaments", value: tournaments },
    { href: "/admin/disputes", icon: Flag, label: "Open disputes", value: disputes },
  ];

  return (
    <div className="container py-10">
      <h1 className="font-display text-3xl font-bold">Admin console</h1>
      <p className="mt-2 text-muted-foreground">Platform management.</p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {tiles.map((t) => (
          <Link key={t.href} href={t.href}>
            <Card className="transition-colors hover:border-primary/40">
              <CardContent className="p-6">
                <div className="mb-3 grid h-10 w-10 place-items-center rounded-lg bg-primary/15 text-primary">
                  <t.icon className="h-5 w-5" />
                </div>
                <div className="text-xs uppercase tracking-wider text-muted-foreground">{t.label}</div>
                <div className="mt-1 font-display text-3xl font-bold">{t.value}</div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
