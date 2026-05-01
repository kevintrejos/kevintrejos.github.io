import { NextResponse } from "next/server";
import { getNowPlaying } from "@/lib/integrations/nowplaying-mac";
import { getSpotifyExtras } from "@/lib/integrations/spotify";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  const np = await getNowPlaying();
  if (!np) return NextResponse.json({ playing: null });

  const extras =
    np.source === "spotify" ? await getSpotifyExtras().catch(() => null) : null;

  return NextResponse.json({ playing: { ...np, extras } });
}
