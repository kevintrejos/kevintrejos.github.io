import SunCalc from "suncalc";
import { config } from "@/lib/config";
import type { SunInfo } from "@hd/shared/types";

export function getSunInfo(date = new Date()): SunInfo {
  const t = SunCalc.getTimes(date, config.home.lat, config.home.lng);
  return {
    sunrise: t.sunrise.toISOString(),
    sunset: t.sunset.toISOString(),
    civilDawn: t.dawn.toISOString(),
    civilDusk: t.dusk.toISOString(),
    goldenHourStart: t.goldenHour.toISOString(),
    goldenHourEnd: t.goldenHourEnd.toISOString(),
  };
}
