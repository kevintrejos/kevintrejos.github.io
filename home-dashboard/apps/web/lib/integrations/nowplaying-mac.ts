import "server-only";
import { spawn, execFile } from "node:child_process";
import { promisify } from "node:util";
import path from "node:path";
import type { NowPlaying } from "@hd/shared/types";
import { spotifyControl } from "./spotify";

const exec = promisify(execFile);

const BIN =
  process.env.NOWPLAYING_BIN ??
  path.join(process.cwd(), "../../tools/nowplaying/.build/release/nowplaying");

export async function getNowPlaying(): Promise<NowPlaying | null> {
  try {
    const out = await runOnce();
    return out;
  } catch {
    return null;
  }
}

function runOnce(): Promise<NowPlaying | null> {
  return new Promise((resolve, reject) => {
    const proc = spawn(BIN, ["--once"], { stdio: ["ignore", "pipe", "pipe"] });
    const out: Buffer[] = [];
    const err: Buffer[] = [];
    proc.stdout.on("data", (b) => out.push(b));
    proc.stderr.on("data", (b) => err.push(b));
    proc.on("close", (code) => {
      if (code !== 0) return reject(new Error(`nowplaying exit ${code}: ${Buffer.concat(err)}`));
      const text = Buffer.concat(out).toString("utf8").trim();
      if (!text) return resolve(null);
      try { resolve(JSON.parse(text) as NowPlaying); } catch (e) { reject(e); }
    });
  });
}

const KEY_CODES: Record<string, number> = {
  play: 100,
  pause: 100,
  toggle: 100,
  next: 101,
  previous: 99,
};

export async function sendMediaKey(action: keyof typeof KEY_CODES): Promise<void> {
  // Prefer Spotify Web API when Spotify is the active source — gives finer control
  // and works even if Spotify is in the background.
  try {
    const np = await getNowPlaying();
    if (np?.source === "spotify") {
      const map = { play: "play", pause: "pause", toggle: np.isPlaying ? "pause" : "play", next: "next", previous: "previous" } as const;
      await spotifyControl(map[action] as "play" | "pause" | "next" | "previous");
      return;
    }
  } catch { /* fall through to media keys */ }

  const code = KEY_CODES[action];
  if (code == null) throw new Error(`unknown action: ${action}`);
  await exec("osascript", [
    "-e",
    `tell application "System Events" to key code ${code}`,
  ]);
}
