"use client";

import { useState } from "react";
import { useSWRConfig } from "swr";
import { Button } from "@/components/ui/button";

export function TodoComposer() {
  const { mutate } = useSWRConfig();
  const [title, setTitle] = useState("");
  const [source, setSource] = useState<"asana" | "linear">("asana");
  const [submitting, setSubmitting] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setSubmitting(true);
    try {
      await fetch("/api/todos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: title.trim(), source }),
      });
      setTitle("");
      mutate("/api/todos");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={submit} className="flex gap-2">
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Quick todo…"
        className="flex-1 rounded-lg border border-(--color-border) bg-(--color-card) px-3 h-10"
      />
      <select
        value={source}
        onChange={(e) => setSource(e.target.value as "asana" | "linear")}
        className="rounded-lg border border-(--color-border) bg-(--color-card) px-2 h-10 text-sm"
      >
        <option value="asana">Asana</option>
        <option value="linear">Linear</option>
      </select>
      <Button type="submit" disabled={submitting}>Add</Button>
    </form>
  );
}
