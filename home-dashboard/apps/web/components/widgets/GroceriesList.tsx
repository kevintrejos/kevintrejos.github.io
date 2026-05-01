"use client";

import useSWR from "swr";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import type { GroceryItem } from "@hd/shared/types";

const fetcher = (u: string) => fetch(u).then((r) => r.json());

export function GroceriesList() {
  const { data, mutate } = useSWR<{ items: GroceryItem[] }>("/api/groceries", fetcher, {
    refreshInterval: 30_000,
  });
  const items = data?.items ?? [];

  async function togglePurchased(id: number, purchased: boolean) {
    await fetch("/api/groceries", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, purchased }),
    });
    mutate();
  }

  return (
    <Card className="min-h-0 flex flex-col">
      <CardHeader>
        <CardTitle>Groceries</CardTitle>
        <span className="text-xs text-(--color-muted)">{items.length}</span>
      </CardHeader>
      <ul className="flex-1 overflow-y-auto pr-1 space-y-1.5">
        {items.length === 0 && (
          <li className="text-(--color-muted) text-sm">List is empty.</li>
        )}
        {items.map((it) => (
          <li key={it.id} className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={!!it.purchased}
              onChange={(e) => togglePurchased(it.id, e.target.checked)}
              className="size-4"
            />
            <span className={it.purchased ? "line-through text-(--color-muted)" : ""}>
              {it.title}
            </span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
