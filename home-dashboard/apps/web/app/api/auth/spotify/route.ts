import { NextResponse } from "next/server";
import { callbackUrl } from "@/lib/oauth";
import { env } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const SCOPES = [
  "user-read-playback-state",
  "user-modify-playback-state",
  "user-read-currently-playing",
];

export async function GET() {
  const params = new URLSearchParams({
    response_type: "code",
    client_id: env("SPOTIFY_CLIENT_ID"),
    redirect_uri: callbackUrl("spotify"),
    scope: SCOPES.join(" "),
  });
  return NextResponse.redirect(
    `https://accounts.spotify.com/authorize?${params.toString()}`,
  );
}
