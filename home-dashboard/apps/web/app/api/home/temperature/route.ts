import { NextResponse } from "next/server";
import { getHomeClimate } from "@/lib/integrations/home-assistant";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  const climate = await getHomeClimate();
  return NextResponse.json(climate);
}
