import "server-only";
import { google, calendar_v3 } from "googleapis";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { calendarChannels } from "@/lib/db/schema";
import { getToken, saveToken } from "@/lib/oauth";
import { config } from "@/lib/config";
import { env, envOptional } from "@/lib/utils";
import type { CalendarEvent, CalendarSource } from "@hd/shared/types";

async function getClient(): Promise<calendar_v3.Calendar | null> {
  const token = await getToken("google");
  if (!token) return null;

  const auth = new google.auth.OAuth2(
    env("GOOGLE_CLIENT_ID"),
    env("GOOGLE_CLIENT_SECRET"),
  );
  auth.setCredentials({
    access_token: token.accessToken,
    refresh_token: token.refreshToken ?? undefined,
    expiry_date: token.expiresAt ?? undefined,
    scope: token.scope ?? undefined,
  });

  auth.on("tokens", (tokens) => {
    void saveToken({
      provider: "google",
      accessToken: tokens.access_token ?? token.accessToken,
      refreshToken: tokens.refresh_token ?? token.refreshToken,
      expiresAt: tokens.expiry_date ?? token.expiresAt,
      scope: tokens.scope ?? token.scope,
    });
  });

  return google.calendar({ version: "v3", auth });
}

export async function getEventsFromGoogle(
  start: Date,
  end: Date,
): Promise<CalendarEvent[]> {
  if (config.calendarWorkMode === "ical") return getEventsFromWorkICal(start, end);

  const cal = await getClient();
  if (!cal) return [];

  const list = await cal.calendarList.list({ minAccessRole: "reader" });
  const calendars = list.data.items ?? [];

  const all = await Promise.all(
    calendars.map(async (c) => {
      const events = await cal.events.list({
        calendarId: c.id!,
        timeMin: start.toISOString(),
        timeMax: end.toISOString(),
        singleEvents: true,
        orderBy: "startTime",
        maxResults: 250,
      });
      return (events.data.items ?? []).map<CalendarEvent>((ev) => ({
        id: `gcal:${c.id}:${ev.id}`,
        source: classifySource(c) as CalendarSource,
        calendarName: c.summary ?? "Calendar",
        calendarColor: c.backgroundColor ?? null,
        title: ev.summary ?? "(no title)",
        location: ev.location ?? null,
        notes: ev.description ?? null,
        start: ev.start?.dateTime ?? ev.start?.date ?? "",
        end: ev.end?.dateTime ?? ev.end?.date ?? "",
        allDay: !ev.start?.dateTime,
        attendees: (ev.attendees ?? [])
          .map((a) => a.email)
          .filter((s): s is string => !!s),
      }));
    }),
  );
  return all.flat();
}

function classifySource(
  c: calendar_v3.Schema$CalendarListEntry,
): CalendarSource {
  const workOwners = (envOptional("WORK_CALENDAR_OWNERS") ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  if (c.id && workOwners.some((o) => c.id!.includes(o))) return "google-work";
  return "google-personal";
}

async function getEventsFromWorkICal(
  start: Date,
  end: Date,
): Promise<CalendarEvent[]> {
  const urls = (envOptional("WORK_CALENDAR_ICAL_URLS") ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  if (urls.length === 0) return [];
  const all = await Promise.all(urls.map((u) => fetchAndParseICal(u, start, end)));
  return all.flat();
}

async function fetchAndParseICal(
  _url: string,
  _start: Date,
  _end: Date,
): Promise<CalendarEvent[]> {
  // TODO: implement minimal RFC5545 parser or pull in `node-ical`.
  // Deferred to docs/03-oauth-setup.md fallback path.
  return [];
}

export async function registerWatchChannel(calendarId: string): Promise<void> {
  const cal = await getClient();
  if (!cal) throw new Error("Google not connected");

  const channelId = `hd-${calendarId}-${Date.now()}`;
  const expiration = Date.now() + 7 * 24 * 60 * 60 * 1000;
  const webhookUrl = `${env("PUBLIC_BASE_URL")}/api/calendar/webhook`;

  const r = await cal.events.watch({
    calendarId,
    requestBody: {
      id: channelId,
      type: "web_hook",
      address: webhookUrl,
      expiration: String(expiration),
    },
  });

  await db.insert(calendarChannels).values({
    channelId,
    resourceId: r.data.resourceId ?? "",
    calendarId,
    expiresAt: Number(r.data.expiration ?? expiration),
  });
}

export async function handleGoogleCalendarPush(_input: {
  channelId: string;
  resourceId: string;
  resourceState: string;
  messageNumber: string;
}): Promise<void> {
  // Push notifications carry no payload. Trigger a fresh fetch + SSE publish
  // in the route handler. (We keep this thin so the route handler is testable.)
}

export async function renewExpiringChannels(): Promise<void> {
  const soon = Date.now() + 24 * 60 * 60 * 1000;
  const expiring = await db.select().from(calendarChannels);
  for (const ch of expiring) {
    if (ch.expiresAt < soon) {
      await registerWatchChannel(ch.calendarId);
      await db.delete(calendarChannels).where(eq(calendarChannels.channelId, ch.channelId));
    }
  }
}

export async function createEvent(input: {
  calendarId?: string;
  title: string;
  start: Date;
  end: Date;
  location?: string;
  notes?: string;
}): Promise<{ id: string; htmlLink: string | null }> {
  const cal = await getClient();
  if (!cal) throw new Error("Google not connected");
  const r = await cal.events.insert({
    calendarId: input.calendarId ?? "primary",
    requestBody: {
      summary: input.title,
      location: input.location,
      description: input.notes,
      start: { dateTime: input.start.toISOString() },
      end: { dateTime: input.end.toISOString() },
    },
  });
  return { id: r.data.id ?? "", htmlLink: r.data.htmlLink ?? null };
}
