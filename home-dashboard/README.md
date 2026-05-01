# Polymorphic Stardust

Home dashboard for a wall-mounted 50" TV driven by a Mac mini. Calendars, traffic, todos, groceries, music, weather, and a voice agent — all backed by a single Next.js process and a handful of small Swift CLIs.

## Architecture (one paragraph)

A Next.js 15 server runs on the Mac mini. Chrome in `--kiosk` mode points at it on the TV; the same server also serves a mobile-optimized `/m` route reachable from your phone over Tailscale + Caddy. Calendars come from EventKit (iCloud) and the Google Calendar API (your personal Gmail, with work calendars shared in). Todos merge Asana + Linear. Traffic uses Google's Routes API. Music telemetry comes from a private-API Swift CLI that reads `MediaRemote.framework`; transport control falls back to media keys via `osascript` when needed. The voice agent: Hammerspoon hotkey → `sox` → `whisper.cpp` (Metal) → Claude Sonnet 4.6 with `tool_use` → live SSE banner on the dashboard. Home Assistant runs in Docker on the same Mac mini and powers the thermostat widget.

## Quick start

```sh
cp .env.example .env             # fill in
npm install
(cd apps/web && npm run build)
swift build -c release --package-path tools/calendar-bridge
swift build -c release --package-path tools/nowplaying
./infra/setup.sh                 # registers launchd agents
```

Then read [`docs/02-mac-mini-setup.md`](docs/02-mac-mini-setup.md) for the rest.

## Layout

```
apps/web/                Next.js — dashboard + mobile + API
apps/voice-agent/        Node CLI — record → whisper → Claude → POST
tools/calendar-bridge/   Swift — EventKit → ndjson
tools/nowplaying/        Swift — MediaRemote → JSON
packages/shared/         shared TS types
infra/                   launchd, Caddyfile, docker-compose, Hammerspoon
docs/                    setup guides
```

## Status

This is v0/v1 scaffolding. Verified on Linux: TypeScript compiles, types align across workspaces. Not yet verified on a Mac mini — anything macOS-specific (Swift, EventKit, MediaRemote, launchd, `pmset`, `osascript`, whisper.cpp Metal) needs a first run on hardware. Tracker: see the per-module smoke tests in the implementation plan.

## License

Private. Do not redistribute.
