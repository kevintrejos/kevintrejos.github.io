import { NextResponse } from "next/server";
import { z } from "zod";
import * as asana from "@/lib/integrations/asana";
import * as linear from "@/lib/integrations/linear";
import { publish } from "@/lib/sse";
import type { Todo } from "@hd/shared/types";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  const [a, l] = await Promise.allSettled([
    asana.listTodayAndOverdue(),
    linear.listTodayAndOverdue(),
  ]);
  const todos: Todo[] = [
    ...(a.status === "fulfilled" ? a.value : []),
    ...(l.status === "fulfilled" ? l.value : []),
  ].sort((x, y) => {
    if (!x.due && !y.due) return 0;
    if (!x.due) return 1;
    if (!y.due) return -1;
    return +new Date(x.due) - +new Date(y.due);
  });
  return NextResponse.json({ todos });
}

const CreateBody = z.object({
  title: z.string().min(1),
  due: z.string().datetime().optional(),
  source: z.enum(["asana", "linear"]).optional(),
});

export async function POST(req: Request) {
  const body = CreateBody.parse(await req.json());
  const source = body.source ?? "asana";
  const created =
    source === "linear"
      ? await linear.createTodo(body.title, body.due)
      : await asana.createTodo(body.title, body.due);
  publish("todos", { reason: "created", id: created.id });
  return NextResponse.json({ todo: created });
}
