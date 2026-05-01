"use client";

import useSWR from "swr";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Todo } from "@hd/shared/types";

const fetcher = (u: string) => fetch(u).then((r) => r.json());

export function TodosList() {
  const { data } = useSWR<{ todos: Todo[] }>("/api/todos", fetcher, {
    refreshInterval: 60_000,
  });
  const todos = data?.todos ?? [];

  return (
    <Card className="min-h-0 flex flex-col">
      <CardHeader>
        <CardTitle>Today</CardTitle>
        <span className="text-xs text-(--color-muted)">{todos.length}</span>
      </CardHeader>
      <ul className="flex-1 overflow-y-auto pr-1 space-y-1.5">
        {todos.length === 0 && (
          <li className="text-(--color-muted) text-sm">No todos due.</li>
        )}
        {todos.map((t) => (
          <li key={t.id} className="flex items-baseline gap-2">
            <span className={isOverdue(t) ? "text-red-500" : ""}>{t.title}</span>
            {t.due && (
              <span className="text-xs text-(--color-muted) tabular-nums">
                {dueLabel(t.due)}
              </span>
            )}
            <Badge className="ml-auto shrink-0 text-[10px]">
              {t.source}
            </Badge>
          </li>
        ))}
      </ul>
    </Card>
  );
}

function isOverdue(t: Todo): boolean {
  return !!t.due && new Date(t.due) < new Date();
}

function dueLabel(iso: string) {
  const d = new Date(iso);
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const diff = Math.round((+d - +today) / 86400000);
  if (diff < 0) return `${-diff}d ago`;
  if (diff === 0) return "today";
  if (diff === 1) return "tomorrow";
  return d.toLocaleDateString([], { month: "short", day: "numeric" });
}
