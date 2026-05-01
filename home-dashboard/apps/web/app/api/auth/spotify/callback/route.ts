import { NextResponse } from "next/server";
import { callbackUrl, saveToken } from "@/lib/oauth";
import { env } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(req: Request) {
  const code = new URL(req.url).searchParams.get("code");
  if (!code) return new NextResponse("missing code", { status: 400 });

  const auth = Buffer.from(
    `${env("SPOTIFY_CLIENT_ID")}:${env("SPOTIFY_CLIENT_SECRET")}`,
  ).toString("base64");

  const r = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      grant_type: "authorization_code",
      code,
      redirect_uri: callbackUrl("spotify"),
    }),
  });
  if (!r.ok) {
    return new NextResponse(await r.text(), { status: r.status });
  }
  const t = (await r.json()) as {
    access_token: string;
    refresh_token: string;
    expires_in: number;
    scope: string;
  };

  await saveToken({
    provider: "spotify",
    accessToken: t.access_token,
    refreshToken: t.refresh_token,
    expiresAt: Date.now() + t.expires_in * 1000,
    scope: t.scope,
  });

  return NextResponse.redirect(new URL("/m", req.url));
}
