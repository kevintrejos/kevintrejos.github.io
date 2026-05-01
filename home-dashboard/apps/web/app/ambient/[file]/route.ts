import { NextResponse } from "next/server";
import fs from "node:fs/promises";
import path from "node:path";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const PHOTO_DIR =
  process.env.AMBIENT_PHOTO_DIR ?? path.join(process.cwd(), "data/ambient");

const MIME: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".avif": "image/avif",
};

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ file: string }> },
) {
  const { file } = await params;
  const decoded = decodeURIComponent(file);
  if (decoded.includes("/") || decoded.includes("..")) {
    return new NextResponse("nope", { status: 400 });
  }
  const ext = path.extname(decoded).toLowerCase();
  const type = MIME[ext];
  if (!type) return new NextResponse("nope", { status: 400 });

  const buf = await fs.readFile(path.join(PHOTO_DIR, decoded));
  return new NextResponse(new Uint8Array(buf), {
    headers: {
      "Content-Type": type,
      "Cache-Control": "public, max-age=300",
    },
  });
}
