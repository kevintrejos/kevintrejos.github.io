import { NextResponse } from "next/server";
import { getTravelTimes } from "@/lib/integrations/google-maps";
import { config } from "@/lib/config";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  const results = await getTravelTimes(config.trafficDestinations);
  return NextResponse.json({ destinations: results });
}
