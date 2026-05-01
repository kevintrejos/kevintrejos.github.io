import "server-only";
import { env, envOptional } from "@/lib/utils";
import type { HomeClimate } from "@hd/shared/types";

function baseUrl() {
  return env("HASS_URL");
}

function headers() {
  return {
    Authorization: `Bearer ${env("HASS_TOKEN")}`,
    "Content-Type": "application/json",
  };
}

type State = { entity_id: string; state: string; attributes: Record<string, unknown> };

async function getState(entityId: string): Promise<State | null> {
  if (!entityId) return null;
  const r = await fetch(`${baseUrl()}/api/states/${entityId}`, {
    headers: headers(),
    cache: "no-store",
  });
  if (!r.ok) return null;
  return (await r.json()) as State;
}

export async function getHomeClimate(): Promise<HomeClimate> {
  const climateId = envOptional("HASS_CLIMATE_ENTITY") ?? "climate.thermostat";
  const insideId = envOptional("HASS_INSIDE_TEMP_ENTITY");
  const outsideId = envOptional("HASS_OUTSIDE_TEMP_ENTITY");

  const [climate, inside, outside] = await Promise.all([
    getState(climateId),
    insideId ? getState(insideId) : Promise.resolve(null),
    outsideId ? getState(outsideId) : Promise.resolve(null),
  ]);

  const cAttrs = climate?.attributes as
    | {
        current_temperature?: number;
        temperature?: number;
        current_humidity?: number;
        hvac_action?: HomeClimate["hvacAction"];
      }
    | undefined;

  return {
    insideTempF: numAttr(inside?.state) ?? cAttrs?.current_temperature ?? null,
    outsideTempF: numAttr(outside?.state) ?? null,
    humidity: cAttrs?.current_humidity ?? null,
    setpointF: cAttrs?.temperature ?? null,
    mode: (climate?.state as HomeClimate["mode"]) ?? null,
    hvacAction: cAttrs?.hvac_action ?? null,
  };
}

function numAttr(v: string | undefined): number | null {
  if (v == null) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

export async function setThermostat(
  setpointF: number,
  mode?: "heat" | "cool" | "auto" | "off",
): Promise<void> {
  const climateId = envOptional("HASS_CLIMATE_ENTITY") ?? "climate.thermostat";

  if (mode) {
    await callService("climate", "set_hvac_mode", {
      entity_id: climateId,
      hvac_mode: mode,
    });
  }
  await callService("climate", "set_temperature", {
    entity_id: climateId,
    temperature: setpointF,
  });
}

async function callService(
  domain: string,
  service: string,
  body: object,
): Promise<void> {
  const r = await fetch(`${baseUrl()}/api/services/${domain}/${service}`, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify(body),
  });
  if (!r.ok) throw new Error(`HA ${domain}.${service} ${r.status}: ${await r.text()}`);
}

export async function callServicePublic(
  domain: string,
  service: string,
  data: object,
): Promise<void> {
  await callService(domain, service, data);
}
