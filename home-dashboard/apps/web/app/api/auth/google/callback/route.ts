import { NextResponse } from "next/server";
import { google } from "googleapis";
import { callbackUrl, saveToken } from "@/lib/oauth";
import { env } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  if (!code) return new NextResponse("missing code", { status: 400 });

  const client = new google.auth.OAuth2(
    env("GOOGLE_CLIENT_ID"),
    env("GOOGLE_CLIENT_SECRET"),
    callbackUrl("google"),
  );
  const { tokens } = await client.getToken(code);

  await saveToken({
    provider: "google",
    accessToken: tokens.access_token ?? "",
    refreshToken: tokens.refresh_token ?? null,
    expiresAt: tokens.expiry_date ?? null,
    scope: tokens.scope ?? null,
  });

  return NextResponse.redirect(new URL("/m", req.url));
}
