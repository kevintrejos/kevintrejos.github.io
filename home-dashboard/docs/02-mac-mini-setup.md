# 02 — Mac mini setup

End-to-end walkthrough. Total time: ~45 minutes once you have the credentials from `03-oauth-setup.md`.

## 1. Clone the repo

```sh
cd ~
git clone git@github.com:kevintrejos/home-dashboard.git
cd home-dashboard
cp .env.example .env
# Open .env and fill in EVERY non-optional value before continuing.
```

## 2. Install dependencies

```sh
brew install node@22 caddy hammerspoon sox whisper-cpp tailscale docker-compose
npm install
(cd apps/web && npm run build)
swift build -c release --package-path tools/calendar-bridge
swift build -c release --package-path tools/nowplaying
```

The first run of `calendar-bridge` will trigger macOS to ask for Calendar permission. Grant it via System Settings → Privacy & Security → Calendars.

## 3. Configure the dashboard's calendar mode

Default `CALENDAR_WORK_MODE=api` (preferred). If your employer disabled external calendar sharing, set it to `ical` and populate `WORK_CALENDAR_ICAL_URLS`.

## 4. Tailscale + Caddy TLS

```sh
sudo tailscale up
sudo tailscale cert stardust.YOUR_TAILNET.ts.net   # one-time priming
```

Edit `infra/Caddyfile`, replace `TAILNET` with your actual tailnet name (visible in the Tailscale admin DNS settings).

## 5. Load launch agents

```sh
./infra/setup.sh
```

This substitutes `CHANGE_ME` with `$USER` in each plist, copies them into `~/Library/LaunchAgents/`, and bootstraps them.

Verify:

```sh
launchctl list | grep com.kt.dashboard
tail -f ~/Library/Logs/home-dashboard/web.err.log
```

## 6. Energy Saver — Mac mini stays on, display sleeps

```sh
sudo pmset -a sleep 0          # disable system sleep
sudo pmset -a displaysleep 0   # display only sleeps via the cron-style launchd job
```

Or via Settings → Energy: "Prevent automatic sleeping when the display is off" → on.

## 7. Hammerspoon

Open Hammerspoon, grant Accessibility permission, then:

```sh
mkdir -p ~/.hammerspoon
echo "package.path = package.path .. ';$HOME/home-dashboard/infra/hammerspoon/?.lua'" > ~/.hammerspoon/init.lua
echo "require 'init'" >> ~/.hammerspoon/init.lua
```

Reload Hammerspoon. Press Cmd+Shift+Space — you should see the `🎙 listening` flash on screen.

## 8. Kiosk

The kiosk plist already runs Chrome at login in `--kiosk --app=http://localhost:3000`. Sign into Chrome **only** with a personal account or none at all. Reboot to verify the dashboard auto-launches on the TV.

## 9. Phone access

Add `stardust.YOUR_TAILNET.ts.net` to your phone's home screen. Caddy serves the mobile route at the root since `/m` is the manifest's `start_url`.
