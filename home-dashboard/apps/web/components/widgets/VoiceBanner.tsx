"use client";

import { useEffect, useState } from "react";

type Banner = { transcript: string; spoken: string; at: number } | null;

export function VoiceBanner() {
  const [banner, setBanner] = useState<Banner>(null);

  useEffect(() => {
    const es = new EventSource("/api/stream");
    const handler = (e: MessageEvent) => {
      const msg = JSON.parse(e.data) as { transcript: string; spoken: string };
      setBanner({ ...msg, at: Date.now() });
      setTimeout(() => setBanner((b) => (b && Date.now() - b.at >= 4000 ? null : b)), 4500);
    };
    es.addEventListener("voice", handler);
    return () => {
      es.removeEventListener("voice", handler);
      es.close();
    };
  }, []);

  if (!banner) return null;

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 rounded-2xl px-6 py-3 bg-(--color-accent) text-white shadow-2xl fade-in">
      <div className="text-sm opacity-80 italic">"{banner.transcript}"</div>
      <div className="text-base font-medium">{banner.spoken}</div>
    </div>
  );
}
