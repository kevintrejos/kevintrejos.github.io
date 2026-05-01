export type CalendarSource = "icloud" | "google-personal" | "google-work";

export type CalendarEvent = {
  id: string;
  source: CalendarSource;
  calendarName: string;
  calendarColor: string | null;
  title: string;
  location: string | null;
  notes: string | null;
  start: string;
  end: string;
  allDay: boolean;
  attendees: string[];
};

export type Todo = {
  id: string;
  source: "asana" | "linear";
  title: string;
  due: string | null;
  completed: boolean;
  url: string;
  project: string | null;
};

export type GroceryItem = {
  id: number;
  title: string;
  purchased: boolean;
  createdAt: number;
};

export type TravelTime = {
  id: string;
  label: string;
  durationSec: number | null;
  durationFreeFlowSec: number | null;
  distanceMeters: number | null;
  error: string | null;
};

export type NowPlaying = {
  source: "spotify" | "apple-music" | "youtube-music" | "podcast" | "unknown";
  app: string;
  title: string;
  artist: string;
  album: string | null;
  artworkUrl: string | null;
  positionMs: number | null;
  durationMs: number | null;
  isPlaying: boolean;
};

export type HomeClimate = {
  insideTempF: number | null;
  outsideTempF: number | null;
  humidity: number | null;
  setpointF: number | null;
  mode: "heat" | "cool" | "auto" | "off" | null;
  hvacAction: "heating" | "cooling" | "idle" | "off" | null;
};

export type Weather = {
  tempF: number;
  feelsLikeF: number;
  conditionCode: string;
  conditionLabel: string;
  highF: number;
  lowF: number;
  precipitationProbability: number;
  iconKey: string;
  observedAt: number;
};

export type SunInfo = {
  sunrise: string;
  sunset: string;
  civilDawn: string;
  civilDusk: string;
  goldenHourStart: string;
  goldenHourEnd: string;
};
