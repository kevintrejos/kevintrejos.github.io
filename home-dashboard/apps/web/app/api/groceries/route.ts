import { NextResponse } from "next/server";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { groceries } from "@/lib/db/schema";
import { publish } from "@/lib/sse";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(req: Request) {
  const includePurchased = new URL(req.url).searchParams.get("all") === "1";
  const rows = await db.select().from(groceries).orderBy(groceries.createdAt);
  const items = rows
    .filter((r) => includePurchased || r.purchased === 0)
    .map((r) => ({
      id: r.id,
      title: r.title,
      purchased: r.purchased === 1,
      createdAt: r.createdAt,
    }));
  return NextResponse.json({ items });
}

const CreateBody = z.object({ title: z.string().min(1) });

export async function POST(req: Request) {
  const body = CreateBody.parse(await req.json());
  const [item] = await db
    .insert(groceries)
    .values({ title: body.title.trim(), purchased: 0 })
    .returning();
  publish("groceries", { reason: "added", id: item.id });
  return NextResponse.json({ item });
}

const PatchBody = z.object({
  id: z.number().int(),
  purchased: z.boolean(),
});

export async function PATCH(req: Request) {
  const body = PatchBody.parse(await req.json());
  const [item] = await db
    .update(groceries)
    .set({ purchased: body.purchased ? 1 : 0 })
    .where(eq(groceries.id, body.id))
    .returning();
  publish("groceries", { reason: "patched", id: body.id });
  return NextResponse.json({ item });
}

export async function DELETE(req: Request) {
  const id = Number(new URL(req.url).searchParams.get("id"));
  if (!Number.isFinite(id)) {
    return new NextResponse("bad id", { status: 400 });
  }
  await db.delete(groceries).where(eq(groceries.id, id));
  publish("groceries", { reason: "deleted", id });
  return new NextResponse(null, { status: 204 });
}
