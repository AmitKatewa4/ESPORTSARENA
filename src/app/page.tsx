import Link from "next/link";
import { Trophy, Gavel, BarChart3, Zap, Users, Gamepad2, ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { prisma } from "@/server/db";

export const revalidate = 60;

async function getCounts() {
  try {
    const [games, tournaments, players, teams] = await Promise.all([
      prisma.game.count({ where: { isActive: true } }),
      prisma.tournament.count({ where: { isPublic: true } }),
      prisma.user.count(),
      prisma.team.count(),
    ]);
    return { games, tournaments, players, teams };
  } catch {
    return { games: 0, tournaments: 0, players: 0, teams: 0 };
  }
}

export default async function HomePage() {
  const counts = await getCounts();
  return (
    <>
      <section className="relative overflow-hidden border-b border-border">
        <div className="absolute inset-0 hero-grid opacity-30" />
        <div className="absolute -top-40 left-1/2 h-[500px] w-[800px] -translate-x-1/2 rounded-full bg-primary/20 blur-3xl" />
        <div className="container relative grid gap-10 py-20 md:grid-cols-2 md:py-28 md:gap-16">
          <div className="flex flex-col justify-center">
            <Badge variant="accent" className="mb-5 w-fit">
              <Sparkles className="mr-1.5 h-3 w-3" /> Multi-game · Multi-format · Realtime
            </Badge>
            <h1 className="font-display text-4xl font-bold leading-tight md:text-6xl">
              Run esports tournaments
              <br />
              <span className="gradient-text">like the big leagues.</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg text-muted-foreground">
              Brackets, live scoring, player stats, leaderboards and an{" "}
              <span className="font-semibold text-foreground">IPL-style auction room</span> — all in
              one platform. FC 26, BGMI, Valorant, Free Fire and more.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href="/tournaments">
                  Browse tournaments <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/dashboard/tournaments/new">Host a tournament</Link>
              </Button>
            </div>
            <dl className="mt-10 grid grid-cols-4 gap-6 border-t border-border pt-6 max-w-md">
              <Stat label="Games" value={counts.games} />
              <Stat label="Tournaments" value={counts.tournaments} />
              <Stat label="Players" value={counts.players} />
              <Stat label="Teams" value={counts.teams} />
            </dl>
          </div>
          <HeroVisual />
        </div>
      </section>

      <section className="border-b border-border">
        <div className="container py-16 md:py-24">
          <div className="mb-10 max-w-2xl">
            <h2 className="font-display text-3xl font-bold md:text-4xl">Everything an organizer needs.</h2>
            <p className="mt-3 text-muted-foreground">
              From a single 1v1 ladder to a 64-team double-elim with a player auction — Esports Arena
              scales with you.
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Feature icon={Trophy} title="Tournaments & Brackets">
              Single-elim, double-elim, round-robin, Swiss, and group-stage → knockout. Auto-seeding,
              schedules, room codes.
            </Feature>
            <Feature icon={Zap} title="Live Scoring">
              Assign a scorer per match. Game-aware forms (kills, ACS, goals, placement) drive
              standings and player stats automatically.
            </Feature>
            <Feature icon={Gavel} title="IPL-style Auction">
              Realtime bidding room with bid timers, budgets per team, sold/unsold queues and
              re-auction — built right in.
            </Feature>
            <Feature icon={BarChart3} title="Career Stats">
              Every match feeds into per-game player profiles, team rankings and seasonal leaderboards.
            </Feature>
            <Feature icon={Users} title="Teams & Communities">
              Build a roster, manage subs, accept registrations and grow your following.
            </Feature>
            <Feature icon={Gamepad2} title="Multi-Game">
              FC 26, BGMI, Valorant, Free Fire, CS2 — add new titles with a single admin form.
            </Feature>
          </div>
        </div>
      </section>

      <section className="border-b border-border bg-secondary/30">
        <div className="container py-16 md:py-24">
          <div className="mb-10 grid items-end gap-6 md:grid-cols-2">
            <div>
              <h2 className="font-display text-3xl font-bold md:text-4xl">Three roles, one platform.</h2>
              <p className="mt-3 text-muted-foreground">
                Whether you organize, compete, or watch — there's a home for you here.
              </p>
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            <RoleCard
              title="For Organizers"
              points={[
                "Create tournaments in minutes",
                "Auto-generate brackets",
                "Assign scorers & run auctions",
                "Moderate disputes",
              ]}
              cta="Host a tournament"
              href="/dashboard/tournaments/new"
            />
            <RoleCard
              title="For Players & Teams"
              points={[
                "Pro-grade career profile",
                "Per-game stat tracking",
                "Get drafted in auctions",
                "Climb the leaderboard",
              ]}
              cta="Create your profile"
              href="/auth/sign-in"
            />
            <RoleCard
              title="For Fans"
              points={[
                "Live scores & realtime auctions",
                "Follow players & teams",
                "Watch standings update live",
                "Discover open tournaments",
              ]}
              cta="Explore"
              href="/tournaments"
            />
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-accent/10" />
        <div className="container relative py-20 md:py-28 text-center">
          <h2 className="mx-auto max-w-2xl font-display text-3xl font-bold md:text-5xl">
            Ready to run your next tournament?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
            Free to start. Built for organizers, polished for spectators.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg">
              <Link href="/auth/sign-in">Get started</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/tournaments">See live tournaments</Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-wider text-muted-foreground">{label}</dt>
      <dd className="mt-1 font-display text-2xl font-bold">{value.toLocaleString()}</dd>
    </div>
  );
}

function Feature({
  icon: Icon,
  title,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <Card className="transition-colors hover:border-primary/40">
      <CardContent className="p-6">
        <div className="mb-4 grid h-10 w-10 place-items-center rounded-md bg-primary/15 text-primary">
          <Icon className="h-5 w-5" />
        </div>
        <h3 className="font-display text-lg font-semibold">{title}</h3>
        <p className="mt-2 text-sm text-muted-foreground">{children}</p>
      </CardContent>
    </Card>
  );
}

function RoleCard({ title, points, cta, href }: { title: string; points: string[]; cta: string; href: string }) {
  return (
    <Card className="flex flex-col">
      <CardContent className="flex flex-1 flex-col p-6">
        <h3 className="font-display text-xl font-bold">{title}</h3>
        <ul className="mt-4 flex-1 space-y-2 text-sm text-muted-foreground">
          {points.map((p) => (
            <li key={p} className="flex items-start gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
              {p}
            </li>
          ))}
        </ul>
        <Button asChild className="mt-6 w-full" variant="outline">
          <Link href={href}>
            {cta} <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
}

function HeroVisual() {
  return (
    <div className="relative">
      <Card className="overflow-hidden">
        <div className="border-b border-border bg-card/80 p-4 flex items-center gap-3">
          <div className="h-2 w-2 rounded-full bg-destructive animate-pulse" />
          <div className="text-xs font-semibold uppercase tracking-wider text-destructive">Live · Auction</div>
          <div className="ml-auto text-xs text-muted-foreground">FC 26 Champions League</div>
        </div>
        <CardContent className="p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs uppercase text-muted-foreground">On the block</div>
              <div className="mt-1 font-display text-2xl font-bold">Aarav "Phantom" R.</div>
              <div className="text-sm text-muted-foreground">Forward · India · Marquee</div>
            </div>
            <div className="text-right">
              <div className="text-xs uppercase text-muted-foreground">Current bid</div>
              <div className="mt-1 font-display text-2xl font-bold text-primary">₹ 1.25 Cr</div>
              <div className="text-xs text-muted-foreground">by Mumbai Mavericks</div>
            </div>
          </div>
          <div>
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Bid timer</span>
              <span className="font-mono font-bold text-destructive">00:07</span>
            </div>
            <div className="h-2 rounded-full bg-secondary overflow-hidden">
              <div className="h-full w-[70%] bg-gradient-to-r from-primary to-accent animate-pulse-glow rounded-full" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 pt-2">
            <Button>Bid +₹5L</Button>
            <Button variant="outline">Bid +₹25L</Button>
          </div>
        </CardContent>
      </Card>
      <Card className="absolute -bottom-6 -left-4 hidden w-56 md:block">
        <CardContent className="p-4">
          <div className="text-xs uppercase text-muted-foreground">Live match</div>
          <div className="mt-1 flex items-center justify-between font-display font-semibold">
            <span>Phoenix FC</span>
            <span className="text-2xl">2 — 1</span>
            <span>Riot SC</span>
          </div>
          <div className="mt-1 text-xs text-muted-foreground">78' · FC 26 · Quarter-final</div>
        </CardContent>
      </Card>
    </div>
  );
}
