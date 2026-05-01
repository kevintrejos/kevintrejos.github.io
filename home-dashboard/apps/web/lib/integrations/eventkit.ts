import "server-only";
import { spawn } from "node:child_process";
import path from "node:path";
import type { CalendarEvent } from "@hd/shared/types";

const BRIDGE_PATH =
  process.env.CALENDAR_BRIDGE_PATH ??
  path.join(
    process.cwd(),
    "../../tools/calendar-bridge/.build/release/calendar-bridge",
  );

let cache: { value: CalendarEvent[]; expiresAt: number } | null = null;
const TTL_MS = 60_000;

export async function getEventsFromIcloud(
  start: Date,
  end: Date,
): Promise<CalendarEvent[]> {
  const now = Date.now();
  if (cache && now < cache.expiresAt) return cache.value;

  const events = await runBridge(["--start", start.toISOString(), "--end", end.toISOString()]);
  cache = { value: events, expiresAt: now + TTL_MS };
  return events;
}

export function invalidateIcloudCache() {
  cache = null;
}

function runBridge(args: string[]): Promise<CalendarEvent[]> {
  return new Promise((resolve, reject) => {
    const proc = spawn(BRIDGE_PATH, args, { stdio: ["ignore", "pipe", "pipe"] });
    const out: Buffer[] = [];
    const err: Buffer[] = [];
    proc.stdout.on("data", (b) => out.push(b));
    proc.stderr.on("data", (b) => err.push(b));
    proc.on("error", reject);
    proc.on("close", (code) => {
      if (code !== 0) {
        return reject(new Error(`calendar-bridge exit ${code}: ${Buffer.concat(err)}`));
      }
      try {
        const text = Buffer.concat(out).toString("utf8").trim();
        if (!text) return resolve([]);
        const events = text
          .split("\n")
          .filter(Boolean)
          .map((line) => JSON.parse(line) as CalendarEvent);
        resolve(events);
      } catch (e) {
        reject(e);
      }
    });
  });
}
