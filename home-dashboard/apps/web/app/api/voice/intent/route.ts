import { NextResponse } from "next/server";
import { z } from "zod";
import Anthropic from "@anthropic-ai/sdk";
import { voiceTools, executeTool, SYSTEM_PROMPT } from "@/lib/voice-tools";
import { publish } from "@/lib/sse";
import { db } from "@/lib/db";
import { voiceLog } from "@/lib/db/schema";
import { env } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 30;

const Body = z.object({ transcript: z.string().min(1) });

export async function POST(req: Request) {
  const { transcript } = Body.parse(await req.json());
  const startedAt = Date.now();

  const client = new Anthropic({ apiKey: env("ANTHROPIC_API_KEY") });

  const response = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 1024,
    system: SYSTEM_PROMPT,
    tools: voiceTools,
    messages: [{ role: "user", content: transcript }],
  });

  const toolCalls = response.content.filter((b) => b.type === "tool_use");
  const textParts = response.content.filter((b) => b.type === "text");

  const results = await Promise.all(
    toolCalls.map(async (call) => {
      try {
        const result = await executeTool(call.name, call.input);
        return { name: call.name, ok: true as const, result };
      } catch (err) {
        return { name: call.name, ok: false as const, error: String(err) };
      }
    }),
  );

  const spoken = textParts.map((t) => t.text).join(" ").trim() || summarize(results);

  await db.insert(voiceLog).values({
    transcript,
    response: JSON.stringify({ text: spoken, tools: results }),
    latencyMs: Date.now() - startedAt,
  });

  publish("voice", { transcript, spoken, results });

  return NextResponse.json({ spoken, results });
}

function summarize(results: Array<{ name: string; ok: boolean }>) {
  if (results.length === 0) return "I didn't catch an action.";
  const ok = results.filter((r) => r.ok).length;
  return ok === results.length ? "Done." : "Some of that didn't work.";
}
