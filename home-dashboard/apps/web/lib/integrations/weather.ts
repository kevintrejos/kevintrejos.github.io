import "server-only";
import { config } from "@/lib/config";
import { env } from "@/lib/utils";
import type { Weather } from "@hd/shared/types";

let cache: { value: Weather; expiresAt: number } | null = null;

export async function getCurrentWeather(): Promise<Weather> {
  if (cache && Date.now() < cache.expiresAt) return cache.value;

  const apiKey = env("PIRATE_WEATHER_API_KEY");
  const { lat, lng } = config.home;
  const url = `https://api.pirateweather.net/forecast/${apiKey}/${lat},${lng}?units=us&exclude=minutely,hourly,alerts`;
  const r = await fetch(url, { cache: "no-store" });
  if (!r.ok) throw new Error(`Pirate Weather ${r.status}: ${await r.text()}`);
  const j = (await r.json()) as {
    currently: {
      temperature: number;
      apparentTemperature: number;
      summary: string;
      icon: string;
      precipProbability: number;
      time: number;
    };
    daily: { data: Array<{ temperatureHigh: number; temperatureLow: number }> };
  };

  const today = j.daily.data[0];
  const value: Weather = {
    tempF: Math.round(j.currently.temperature),
    feelsLikeF: Math.round(j.currently.apparentTemperature),
    conditionCode: j.currently.icon,
    conditionLabel: j.currently.summary,
    highF: Math.round(today.temperatureHigh),
    lowF: Math.round(today.temperatureLow),
    precipitationProbability: j.currently.precipProbability,
    iconKey: j.currently.icon,
    observedAt: j.currently.time * 1000,
  };
  cache = { value, expiresAt: Date.now() + 10 * 60_000 };
  return value;
}
