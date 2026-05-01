import { NextResponse } from "next/server";
import { getCurrentWeather } from "@/lib/integrations/weather";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  try {
    return NextResponse.json(await getCurrentWeather());
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 502 });
  }
}
