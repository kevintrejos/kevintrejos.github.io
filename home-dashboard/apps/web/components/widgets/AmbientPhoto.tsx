"use client";

import useSWR from "swr";

const fetcher = (u: string) => fetch(u).then((r) => r.json());

export function AmbientPhoto() {
  const { data } = useSWR<{ src: string | null }>("/api/ambient/next", fetcher, {
    refreshInterval: 5 * 60_000,
  });
  if (!data?.src) {
    return <div className="rounded-2xl border border-(--color-border) bg-(--color-card) h-full" />;
  }
  return (
    <div className="rounded-2xl overflow-hidden h-full bg-black">
      <img src={data.src} alt="" className="w-full h-full object-cover fade-in" />
    </div>
  );
}
