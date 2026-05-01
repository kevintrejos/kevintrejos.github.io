import { NextResponse } from "next/server";
import { z } from "zod";
import { setThermostat } from "@/lib/integrations/home-assistant";
import { publish } from "@/lib/sse";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const Body = z.object({
  setpoint: z.number().min(50).max(90),
  mode: z.enum(["heat", "cool", "auto", "off"]).optional(),
});

export async function POST(req: Request) {
  const body = Body.parse(await req.json());
  await setThermostat(body.setpoint, body.mode);
  publish("home", { reason: "thermostat", setpoint: body.setpoint });
  return NextResponse.json({ ok: true });
}
