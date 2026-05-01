"use client";

import { useState } from "react";
import { useSWRConfig } from "swr";
import { Button } from "@/components/ui/button";

export function GroceryComposer() {
  const { mutate } = useSWRConfig();
  const [title, setTitle] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setSubmitting(true);
    try {
      await fetch("/api/groceries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: title.trim() }),
      });
      setTitle("");
      mutate("/api/groceries");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={submit} className="flex gap-2">
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Add a grocery…"
        className="flex-1 rounded-lg border border-(--color-border) bg-(--color-card) px-3 h-10"
      />
      <Button type="submit" disabled={submitting}>Add</Button>
    </form>
  );
}
