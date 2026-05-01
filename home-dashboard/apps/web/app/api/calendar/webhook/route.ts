import { NextResponse } from "next/server";
import { handleGoogleCalendarPush } from "@/lib/integrations/google-calendar";
import { publish } from "@/lib/sse";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(req: Request) {
  const channelId = req.headers.get("x-goog-channel-id");
  const resourceId = req.headers.get("x-goog-resource-id");
  const resourceState = req.headers.get("x-goog-resource-state");
  const messageNumber = req.headers.get("x-goog-message-number");

  if (!channelId || !resourceId) {
    return new NextResponse("missing headers", { status: 400 });
  }

  await handleGoogleCalendarPush({
    channelId,
    resourceId,
    resourceState: resourceState ?? "",
    messageNumber: messageNumber ?? "",
  });

  publish("calendar", { reason: "push", at: Date.now() });
  return new NextResponse(null, { status: 200 });
}
