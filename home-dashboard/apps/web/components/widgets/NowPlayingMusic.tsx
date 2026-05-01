"use client";

import useSWR from "swr";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Pause, Play, SkipBack, SkipForward } from "lucide-react";
import type { NowPlaying } from "@hd/shared/types";

const fetcher = (u: string) => fetch(u).then((r) => r.json());

export function NowPlayingMusic({ interactive = false }: { interactive?: boolean }) {
  const { data } = useSWR<{ playing: (NowPlaying & { extras: { artworkUrl: string | null } | null }) | null }>(
    "/api/music/now-playing",
    fetcher,
    { refreshInterval: 5_000 },
  );
  const np = data?.playing ?? null;

  async function control(action: "toggle" | "next" | "previous") {
    await fetch("/api/music/control", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Now Playing</CardTitle>
        <span className="text-xs text-(--color-muted)">{np?.app ?? "—"}</span>
      </CardHeader>
      {!np ? (
        <div className="text-(--color-muted) text-sm">Nothing playing.</div>
      ) : (
        <div className="flex items-center gap-3">
          {np.extras?.artworkUrl && (
            <img src={np.extras.artworkUrl} alt="" className="size-16 rounded-md" />
          )}
          <div className="min-w-0 flex-1">
            <div className="truncate font-medium">{np.title}</div>
            <div className="truncate text-sm text-(--color-muted)">
              {np.artist}{np.album ? ` — ${np.album}` : ""}
            </div>
          </div>
          {interactive && (
            <div className="flex gap-1">
              <Button variant="ghost" size="icon" onClick={() => control("previous")}>
                <SkipBack className="size-5" />
              </Button>
              <Button variant="ghost" size="icon" onClick={() => control("toggle")}>
                {np.isPlaying ? <Pause className="size-5" /> : <Play className="size-5" />}
              </Button>
              <Button variant="ghost" size="icon" onClick={() => control("next")}>
                <SkipForward className="size-5" />
              </Button>
            </div>
          )}
        </div>
      )}
    </Card>
  );
}
