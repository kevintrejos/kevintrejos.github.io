"use client";

import useSWR from "swr";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import type { Weather, SunInfo } from "@hd/shared/types";

const fetcher = (u: string) => fetch(u).then((r) => r.json());

export function HeaderClockWeather({ compact = false }: { compact?: boolean }) {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const { data: w } = useSWR<Weather>("/api/weather", fetcher, { refreshInterval: 600_000 });
  const { data: s } = useSWR<SunInfo>("/api/sun", fetcher, { refreshInterval: 6 * 3600_000 });

  return (
    <div className={cn("flex items-baseline justify-between gap-6", compact && "text-sm")}>
      <div className="flex items-baseline gap-4">
        <div className={cn("font-display font-light tabular-nums", compact ? "text-3xl" : "text-7xl")}>
          {now.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}
        </div>
        <div className={cn("text-(--color-muted)", compact ? "text-base" : "text-xl")}>
          {now.toLocaleDateString([], { weekday: "long", month: "long", day: "numeric" })}
        </div>
      </div>

      {w && (
        <div className={cn("flex items-baseline gap-4", compact ? "text-base" : "text-3xl")}>
          <span className="font-medium">{w.tempF}°</span>
          <span className="text-(--color-muted) capitalize">{w.conditionLabel}</span>
          <span className="text-(--color-muted) text-sm">↑{w.highF}° ↓{w.lowF}°</span>
        </div>
      )}

      {s && !compact && (
        <div className="flex gap-3 text-sm text-(--color-muted) tabular-nums">
          <span>↑ {timeOf(s.sunrise)}</span>
          <span>↓ {timeOf(s.sunset)}</span>
        </div>
      )}
    </div>
  );
}

function timeOf(iso: string) {
  return new Date(iso).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}
