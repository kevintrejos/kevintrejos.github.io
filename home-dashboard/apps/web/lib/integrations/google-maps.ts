import "server-only";
import { config } from "@/lib/config";
import { env } from "@/lib/utils";
import type { TravelTime } from "@hd/shared/types";

const ROUTES_URL = "https://routes.googleapis.com/directions/v2:computeRoutes";

type Destination = { id: string; label: string; address: string | undefined };

export async function getTravelTimes(
  destinations: ReadonlyArray<Destination>,
): Promise<TravelTime[]> {
  const apiKey = env("GOOGLE_MAPS_API_KEY");
  const origin = { address: config.home.address };

  const results = await Promise.all(
    destinations.map(async (d) => {
      if (!d.address) {
        return { id: d.id, label: d.label, durationSec: null, durationFreeFlowSec: null, distanceMeters: null, error: "no address" };
      }
      try {
        const [withTraffic, freeFlow] = await Promise.all([
          callRoutes(apiKey, origin, { address: d.address }, "TRAFFIC_AWARE_OPTIMAL"),
          callRoutes(apiKey, origin, { address: d.address }, "TRAFFIC_UNAWARE"),
        ]);
        return {
          id: d.id,
          label: d.label,
          durationSec: withTraffic.duration,
          durationFreeFlowSec: freeFlow.duration,
          distanceMeters: withTraffic.distance,
          error: null,
        };
      } catch (e) {
        return { id: d.id, label: d.label, durationSec: null, durationFreeFlowSec: null, distanceMeters: null, error: String(e) };
      }
    }),
  );
  return results;
}

async function callRoutes(
  apiKey: string,
  origin: { address: string },
  destination: { address: string },
  routingPreference: "TRAFFIC_AWARE_OPTIMAL" | "TRAFFIC_UNAWARE",
): Promise<{ duration: number; distance: number }> {
  const r = await fetch(ROUTES_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": apiKey,
      "X-Goog-FieldMask": "routes.duration,routes.distanceMeters",
    },
    body: JSON.stringify({
      origin: { address: origin.address },
      destination: { address: destination.address },
      travelMode: "DRIVE",
      routingPreference,
    }),
  });
  if (!r.ok) throw new Error(`Routes ${r.status}: ${await r.text()}`);
  const json = (await r.json()) as {
    routes?: Array<{ duration: string; distanceMeters: number }>;
  };
  const route = json.routes?.[0];
  if (!route) throw new Error("no route");
  return {
    duration: parseInt(route.duration.replace(/s$/, ""), 10),
    distance: route.distanceMeters,
  };
}
