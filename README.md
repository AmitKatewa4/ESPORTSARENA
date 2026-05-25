# Esports Arena

A generic, public-facing esports tournament + community platform — **a CricHeroes for esports**. Multi-game (FC 26, BGMI, Valorant, Free Fire, CS2, …), IPL-style virtual auctions, live scoring, brackets, leaderboards and player profiles — all in one app. Web-first (installable PWA on Android/iOS); a native React Native app is planned for phase 2 sharing the same API.

## Tech stack

- **Next.js 14** (App Router) + **TypeScript** + **Tailwind** + custom shadcn-style UI
- **Prisma** + **PostgreSQL** (Supabase or Neon)
- **NextAuth** — Google OAuth + email magic links
- **Supabase Realtime** for the auction room
- **TanStack Query** + **Zustand** on the client
- **PWA** (manifest + service worker + web push)
- **Vercel** for hosting

## Getting started

### 1. Install dependencies

```bash
pnpm install     # or npm install / yarn install
```

### 2. Configure environment

```bash
cp .env.example .env.local
```

Fill in:

| Variable | Where to get it |
|---|---|
| `DATABASE_URL` | Supabase → Project Settings → Database → Connection string (`URI`) |
| `DIRECT_URL` | Same as above but direct (no pgbouncer) — for migrations |
| `NEXTAUTH_SECRET` | `openssl rand -base64 32` |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Google Cloud Console → OAuth 2.0 Client ID, redirect `http://localhost:3000/api/auth/callback/google` |
| `RESEND_API_KEY` | resend.com (optional — magic links log to console in dev otherwise) |
| `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase → Project Settings → API |

### 3. Database

```bash
pnpm db:push      # push the schema to Postgres
pnpm db:seed      # seed FC 26, BGMI, Valorant, Free Fire, CS2
```

### 4. Run

```bash
pnpm dev
```

Open <http://localhost:3000>.

### 5. Promote yourself to admin

After signing in once, manually flip your role in the DB (one-time):

```sql
UPDATE "User" SET role = 'ADMIN' WHERE email = 'you@example.com';
```

That unlocks `/admin` to add games (and you can also create tournaments from `/dashboard`).

## Core flows

| Flow | Where |
|---|---|
| Browse tournaments | `/tournaments` |
| Game hub | `/games/[slug]` |
| Tournament detail | `/tournaments/[slug]` |
| Live auction (spectator + captain) | `/tournaments/[slug]/auction` |
| Organizer dashboard | `/dashboard` |
| Create tournament | `/dashboard/tournaments/new` |
| Manage tournament | `/dashboard/tournaments/[id]` — approve regs, generate bracket |
| Score a match | `/dashboard/tournaments/[id]/matches/[matchId]` |
| Set up auction | `/dashboard/tournaments/[id]/auction` |
| Admin: games | `/admin/games` |

## Project layout

```
prisma/                 # schema + seed
public/                 # manifest, sw.js, icons
src/
  app/                  # routes (App Router)
    api/                # route handlers (REST)
    auth/               # sign-in / verify
    games/              # public catalog
    tournaments/        # public listing & detail
    teams/, players/    # public profiles
    dashboard/          # organizer console (auth-gated)
    admin/              # admin console (role-gated)
  components/
    ui/                 # button / card / input / badge / label / textarea
    site-header.tsx
    site-footer.tsx
  features/             # feature modules
    games/              # admin game form
    teams/
    tournaments/        # form, bracket-view, registrations, controls
    scoring/            # match score form
    auction/            # room + setup form
  lib/                  # utils, bracket generator, realtime, permissions
  server/               # prisma client, NextAuth config
```

## Adding a new game (no migration!)

Sign in as admin → `/admin/games/new` → fill in the stat fields and supported modes/structures. The `statSchema` is JSONB, so new titles don't require a schema change. Tournament-creation, scoring forms and leaderboards all pick up the new game automatically.

## Deferred to later phases

- Real-money entry fees + payouts (Razorpay/Stripe + KYC) — phase 2
- React Native (Expo) mobile app sharing this API — phase 2
- Streaming embeds, sponsorship slots — phase 2
- Coaching marketplace, badges/XP — phase 3
- Direct-from-game-API stat ingestion (Riot, etc.) — phase 3

See [`C:\Users\Amit Katewa\.claude\plans\i-want-to-create-happy-riddle.md`](.) for the full plan.
