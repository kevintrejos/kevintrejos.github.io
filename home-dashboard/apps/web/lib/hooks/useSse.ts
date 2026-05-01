"use client";

import { useEffect } from "react";

export function useSse(channels: string[], onEvent: (channel: string, data: unknown) => void) {
  useEffect(() => {
    const es = new EventSource("/api/stream");
    const handlers = channels.map((c) => {
      const fn = (e: MessageEvent) => onEvent(c, JSON.parse(e.data));
      es.addEventListener(c, fn);
      return [c, fn] as const;
    });
    return () => {
      handlers.forEach(([c, fn]) => es.removeEventListener(c, fn));
      es.close();
    };
  }, [channels.join("|"), onEvent]);
}
