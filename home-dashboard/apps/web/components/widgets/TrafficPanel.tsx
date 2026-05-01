"use client";

import useSWR from "swr";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import type { TravelTime } from "@hd/shared/types";

const fetcher = (u: string) => fetch(u).then((r) => r.json());

export function TrafficPanel({ compact = false }: { compact?: boolean }) {
  const { data } = useSWR<{ destinations: TravelTime[] }>("/api/traffic", fetcher, {
    refreshInterval: 90_000,
  });
  const destinations = data?.destinations ?? [];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Traffic</CardTitle>
      </CardHeader>
      <ul className={compact ? "grid grid-cols-2 gap-2" : "grid grid-cols-5 gap-3"}>
        {destinations.map((d) => (
          <li key={d.id} className="rounded-lg p-2 bg-(--color-bg)">
            <div className="text-xs text-(--color-muted)">{d.label}</div>
            <div className="text-2xl font-medium tabular-nums">
              {d.durationSec ? `${Math.round(d.durationSec / 60)}m` : "—"}
            </div>
            <Delta {...d} />
          </li>
        ))}
      </ul>
    </Card>
  );
}

function Delta({ durationSec, durationFreeFlowSec }: TravelTime) {
  if (!durationSec || !durationFreeFlowSec) return null;
  const deltaMin = Math.round((durationSec - durationFreeFlowSec) / 60);
  if (Math.abs(deltaMin) < 1) return <div className="text-xs text-(--color-muted)">on time</div>;
  const slow = deltaMin > 0;
  return (
    <div className={`text-xs ${slow ? "text-amber-500" : "text-emerald-500"}`}>
      {slow ? "+" : ""}{deltaMin}m vs typical
    </div>
  );
}
