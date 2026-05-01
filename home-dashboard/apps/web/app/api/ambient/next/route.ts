import { NextResponse } from "next/server";
import fs from "node:fs/promises";
import path from "node:path";
import { eq, inArray } from "drizzle-orm";
import { db } from "@/lib/db";
import { ambientCache } from "@/lib/db/schema";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const PHOTO_DIR =
  process.env.AMBIENT_PHOTO_DIR ?? path.join(process.cwd(), "data/ambient");

export async function GET() {
  let entries: string[] = [];
  try {
    entries = (await fs.readdir(PHOTO_DIR))
      .filter((f) => /\.(jpe?g|png|webp|avif)$/i.test(f));
  } catch {
    return NextResponse.json({ src: null });
  }
  if (entries.length === 0) return NextResponse.json({ src: null });

  await Promise.all(
    entries.map((p) =>
      db.insert(ambientCache).values({ path: p, shownAt: 0 }).onConflictDoNothing(),
    ),
  );

  const [least] = await db
    .select()
    .from(ambientCache)
    .where(inArray(ambientCache.path, entries))
    .orderBy(ambientCache.shownAt)
    .limit(1);

  if (!least) return NextResponse.json({ src: null });

  await db
    .update(ambientCache)
    .set({ shownAt: Date.now() })
    .where(eq(ambientCache.path, least.path));

  return NextResponse.json({ src: `/ambient/${encodeURIComponent(least.path)}` });
}
