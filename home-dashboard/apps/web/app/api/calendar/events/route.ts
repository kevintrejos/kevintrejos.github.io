import { NextResponse } from "next/server";
import { getEventsFromIcloud } from "@/lib/integrations/eventkit";
import { getEventsFromGoogle } from "@/lib/integrations/google-calendar";
import type { CalendarEvent } from "@hd/shared/types";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const days = Number(url.searchParams.get("days") ?? "7");
  const start = new Date();
  const end = new Date(start.getTime() + days * 24 * 60 * 60 * 1000);

  const [icloud, google] = await Promise.allSettled([
    getEventsFromIcloud(start, end),
    getEventsFromGoogle(start, end),
  ]);

  const events: CalendarEvent[] = [
    ...(icloud.status === "fulfilled" ? icloud.value : []),
    ...(google.status === "fulfilled" ? google.value : []),
  ].sort((a, b) => +new Date(a.start) - +new Date(b.start));

  const errors = [icloud, google]
    .filter((r): r is PromiseRejectedResult => r.status === "rejected")
    .map((r) => String(r.reason));

  return NextResponse.json({ events, errors });
}
