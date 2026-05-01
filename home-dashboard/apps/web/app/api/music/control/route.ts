import { NextResponse } from "next/server";
import { z } from "zod";
import { sendMediaKey } from "@/lib/integrations/nowplaying-mac";
import { publish } from "@/lib/sse";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const Body = z.object({
  action: z.enum(["play", "pause", "toggle", "next", "previous"]),
});

export async function POST(req: Request) {
  const { action } = Body.parse(await req.json());
  await sendMediaKey(action);
  publish("music", { reason: "control", action, at: Date.now() });
  return NextResponse.json({ ok: true });
}
