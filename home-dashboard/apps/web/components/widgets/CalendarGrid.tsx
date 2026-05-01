"use client";

import useSWR from "swr";
import { useMemo } from "react";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { CalendarEvent } from "@hd/shared/types";

const fetcher = (u: string) => fetch(u).then((r) => r.json());

const SOURCE_BADGE: Record<CalendarEvent["source"], string> = {
  "icloud": "iCloud",
  "google-personal": "Personal",
  "google-work": "Work",
};

export function CalendarGrid({ compact = false }: { compact?: boolean }) {
  const { data } = useSWR<{ events: CalendarEvent[] }>("/api/calendar/events", fetcher, {
    refreshInterval: 60_000,
  });
  const grouped = useMemo(() => groupByDay(data?.events ?? []), [data]);

  return (
    <Card className="min-h-0 flex flex-col">
      <CardHeader>
        <CardTitle>Calendar</CardTitle>
      </CardHeader>
      <div className="flex-1 overflow-y-auto pr-2 space-y-4">
        {grouped.length === 0 && (
          <div className="text-(--color-muted) text-sm">No upcoming events.</div>
        )}
        {grouped.map(([day, events]) => (
          <div key={day}>
            <div className="mb-2 text-xs uppercase tracking-wider text-(--color-muted)">
              {dayLabel(day)}
            </div>
            <ul className="space-y-1.5">
              {events.map((e) => (
                <li key={e.id} className="flex items-baseline gap-3">
                  <span className="tabular-nums text-sm w-20 shrink-0 text-(--color-muted)">
                    {e.allDay ? "all day" : timeOf(e.start)}
                  </span>
                  <span className={compact ? "text-sm" : "text-base"}>{e.title}</span>
                  <Badge className="ml-auto shrink-0" style={badgeStyle(e)}>
                    {SOURCE_BADGE[e.source]}
                  </Badge>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Card>
  );
}

function badgeStyle(e: CalendarEvent): React.CSSProperties {
  if (!e.calendarColor) return {};
  return { borderColor: e.calendarColor, color: e.calendarColor };
}

function groupByDay(events: CalendarEvent[]): Array<[string, CalendarEvent[]]> {
  const map = new Map<string, CalendarEvent[]>();
  for (const e of events) {
    const day = (e.start || "").slice(0, 10);
    if (!day) continue;
    const list = map.get(day) ?? [];
    list.push(e);
    map.set(day, list);
  }
  return [...map.entries()].sort(([a], [b]) => a.localeCompare(b));
}

function dayLabel(yyyymmdd: string): string {
  const d = new Date(`${yyyymmdd}T00:00:00`);
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const diff = Math.round((+d - +today) / 86400000);
  if (diff === 0) return "Today";
  if (diff === 1) return "Tomorrow";
  return d.toLocaleDateString([], { weekday: "long", month: "short", day: "numeric" });
}

function timeOf(iso: string) {
  return new Date(iso).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}
