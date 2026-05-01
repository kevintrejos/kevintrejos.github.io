import SunCalc from "suncalc";

export type Theme = "light" | "dark";

export function themeForLocation(
  date: Date,
  lat: number,
  lng: number,
): Theme {
  const t = SunCalc.getTimes(date, lat, lng);
  return date >= t.dawn && date < t.dusk ? "light" : "dark";
}

export function nextThemeFlip(
  date: Date,
  lat: number,
  lng: number,
): Date {
  const today = SunCalc.getTimes(date, lat, lng);
  if (date < today.dawn) return today.dawn;
  if (date < today.dusk) return today.dusk;
  const tomorrow = SunCalc.getTimes(
    new Date(date.getTime() + 24 * 60 * 60 * 1000),
    lat,
    lng,
  );
  return tomorrow.dawn;
}
