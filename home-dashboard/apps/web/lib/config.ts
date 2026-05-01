export const config = {
  home: {
    lat: Number(process.env.HOME_LAT ?? "37.7749"),
    lng: Number(process.env.HOME_LNG ?? "-122.4194"),
    address: process.env.HOME_ADDRESS ?? "",
    timezone: process.env.HOME_TZ ?? "America/Los_Angeles",
  },
  trafficDestinations: [
    { id: "gym",     label: "Gym",     address: process.env.DEST_GYM },
    { id: "airport", label: "Airport", address: process.env.DEST_AIRPORT },
    { id: "grocery", label: "Grocery", address: process.env.DEST_GROCERY },
    { id: "trails",  label: "Trails",  address: process.env.DEST_TRAILS },
    { id: "parks",   label: "Parks",   address: process.env.DEST_PARKS },
  ].filter((d) => d.address),
  refresh: {
    calendarMs: 60_000,
    trafficMs: 90_000,
    todosMs: 60_000,
    weatherMs: 10 * 60_000,
    nowPlayingMs: 5_000,
    homeTempMs: 30_000,
  },
  calendarWorkMode: (process.env.CALENDAR_WORK_MODE ?? "api") as "api" | "ical",
} as const;
