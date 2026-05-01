import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { oauthTokens } from "@/lib/db/schema";

export type Provider = "google" | "spotify";

export type StoredToken = {
  provider: Provider;
  accessToken: string;
  refreshToken: string | null;
  expiresAt: number | null;
  scope: string | null;
};

export async function saveToken(t: StoredToken) {
  await db
    .insert(oauthTokens)
    .values({
      provider: t.provider,
      accessToken: t.accessToken,
      refreshToken: t.refreshToken,
      expiresAt: t.expiresAt,
      scope: t.scope,
    })
    .onConflictDoUpdate({
      target: oauthTokens.provider,
      set: {
        accessToken: t.accessToken,
        refreshToken: t.refreshToken,
        expiresAt: t.expiresAt,
        scope: t.scope,
      },
    });
}

export async function getToken(provider: Provider): Promise<StoredToken | null> {
  const [row] = await db
    .select()
    .from(oauthTokens)
    .where(eq(oauthTokens.provider, provider))
    .limit(1);
  if (!row) return null;
  return {
    provider: row.provider as Provider,
    accessToken: row.accessToken,
    refreshToken: row.refreshToken,
    expiresAt: row.expiresAt,
    scope: row.scope,
  };
}

export function callbackUrl(provider: Provider): string {
  const base = process.env.PUBLIC_BASE_URL ?? "http://localhost:3000";
  return `${base}/api/auth/${provider}/callback`;
}
