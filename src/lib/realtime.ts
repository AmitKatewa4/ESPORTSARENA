"use client";

import { createClient, SupabaseClient } from "@supabase/supabase-js";

let client: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient | null {
  if (typeof window === "undefined") return null;
  if (client) return client;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;

  client = createClient(url, key, {
    realtime: { params: { eventsPerSecond: 20 } },
  });
  return client;
}

export type AuctionEvent =
  | { type: "player:up"; auctionId: string; playerUserId: string; basePrice: number; timerEndsAt: string }
  | { type: "bid:new"; auctionId: string; bid: number; teamId: string; timerEndsAt: string }
  | { type: "player:sold"; auctionId: string; playerUserId: string; teamId: string | null; price: number | null }
  | { type: "auction:paused"; auctionId: string }
  | { type: "auction:resumed"; auctionId: string };
