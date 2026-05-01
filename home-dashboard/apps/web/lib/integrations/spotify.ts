import "server-only";
import { getToken, saveToken } from "@/lib/oauth";
import { env } from "@/lib/utils";

const API = "https://api.spotify.com/v1";

async function getAccessToken(): Promise<string | null> {
  const t = await getToken("spotify");
  if (!t) return null;
  if (t.expiresAt && Date.now() > t.expiresAt - 60_000 && t.refreshToken) {
    return refresh(t.refreshToken);
  }
  return t.accessToken;
}

async function refresh(refreshToken: string): Promise<string> {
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
      grant_type: "refresh_token",
      refresh_token: refreshToken,
    }),
  });
  if (!r.ok) throw new Error(`Spotify refresh ${r.status}: ${await r.text()}`);
  const t = (await r.json()) as {
    access_token: string;
    expires_in: number;
    refresh_token?: string;
    scope?: string;
  };
  await saveToken({
    provider: "spotify",
    accessToken: t.access_token,
    refreshToken: t.refresh_token ?? refreshToken,
    expiresAt: Date.now() + t.expires_in * 1000,
    scope: t.scope ?? null,
  });
  return t.access_token;
}

export async function getSpotifyExtras(): Promise<{
  artworkUrl: string | null;
  contextUri: string | null;
  device: string | null;
} | null> {
  const token = await getAccessToken();
  if (!token) return null;
  const r = await fetch(`${API}/me/player`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (r.status === 204) return { artworkUrl: null, contextUri: null, device: null };
  if (!r.ok) return null;
  const j = (await r.json()) as {
    item?: { album?: { images?: Array<{ url: string }> } };
    context?: { uri: string };
    device?: { name: string };
  };
  return {
    artworkUrl: j.item?.album?.images?.[0]?.url ?? null,
    contextUri: j.context?.uri ?? null,
    device: j.device?.name ?? null,
  };
}

export async function spotifyControl(action: "play" | "pause" | "next" | "previous"): Promise<void> {
  const token = await getAccessToken();
  if (!token) throw new Error("Spotify not connected");
  const path =
    action === "play" ? "/me/player/play" :
    action === "pause" ? "/me/player/pause" :
    action === "next" ? "/me/player/next" :
    "/me/player/previous";
  const method = action === "play" || action === "pause" ? "PUT" : "POST";
  const r = await fetch(`${API}${path}`, {
    method,
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!r.ok && r.status !== 204) {
    throw new Error(`Spotify ${action} ${r.status}: ${await r.text()}`);
  }
}

export async function spotifyPlayQuery(query: string): Promise<void> {
  const token = await getAccessToken();
  if (!token) throw new Error("Spotify not connected");
  const search = await fetch(
    `${API}/search?q=${encodeURIComponent(query)}&type=track,playlist,album&limit=1`,
    { headers: { Authorization: `Bearer ${token}` } },
  );
  if (!search.ok) throw new Error(`Spotify search ${search.status}`);
  const j = (await search.json()) as {
    tracks?: { items: Array<{ uri: string }> };
    playlists?: { items: Array<{ uri: string }> };
    albums?: { items: Array<{ uri: string }> };
  };
  const uri =
    j.tracks?.items[0]?.uri ??
    j.playlists?.items[0]?.uri ??
    j.albums?.items[0]?.uri;
  if (!uri) throw new Error("no result");

  const body = uri.includes(":track:")
    ? { uris: [uri] }
    : { context_uri: uri };

  const r = await fetch(`${API}/me/player/play`, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
  if (!r.ok && r.status !== 204) throw new Error(`Spotify play ${r.status}`);
}
