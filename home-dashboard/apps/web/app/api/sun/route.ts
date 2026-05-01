import { NextResponse } from "next/server";
import { getSunInfo } from "@/lib/integrations/sun";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  return NextResponse.json(getSunInfo());
}
