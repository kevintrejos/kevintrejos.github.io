"use client";

import useSWR from "swr";
import { useState } from "react";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import type { HomeClimate } from "@hd/shared/types";

const fetcher = (u: string) => fetch(u).then((r) => r.json());

export function HomeTempCard({ interactive = false }: { interactive?: boolean }) {
  const { data, mutate } = useSWR<HomeClimate>("/api/home/temperature", fetcher, {
    refreshInterval: 30_000,
  });
  const [pending, setPending] = useState<number | null>(null);

  async function commit(setpoint: number) {
    setPending(setpoint);
    try {
      await fetch("/api/home/thermostat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ setpoint }),
      });
      mutate();
    } finally {
      setPending(null);
    }
  }

  const setpoint = pending ?? data?.setpointF ?? null;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Home</CardTitle>
        <span className="text-xs text-(--color-muted) capitalize">
          {data?.hvacAction ?? data?.mode ?? "—"}
        </span>
      </CardHeader>
      <div className="flex items-baseline gap-3">
        <span className="text-4xl font-light tabular-nums">
          {data?.insideTempF != null ? `${Math.round(data.insideTempF)}°` : "—"}
        </span>
        <span className="text-sm text-(--color-muted)">
          set {setpoint != null ? `${Math.round(setpoint)}°` : "—"}
        </span>
      </div>
      {interactive && setpoint != null && (
        <input
          type="range"
          min={60}
          max={80}
          step={1}
          defaultValue={setpoint}
          onChange={(e) => commit(Number(e.target.value))}
          className="mt-3 w-full"
        />
      )}
    </Card>
  );
}
