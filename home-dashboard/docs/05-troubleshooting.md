# 05 — Troubleshooting

## Logs

```sh
tail -f ~/Library/Logs/home-dashboard/web.err.log
tail -f ~/Library/Logs/home-dashboard/kiosk.err.log
tail -f ~/Library/Logs/home-dashboard/caddy.err.log
```

## "EventKit access denied"

The Mac mini hasn't been granted Calendars permission. Run the bridge once interactively:

```sh
~/home-dashboard/tools/calendar-bridge/.build/release/calendar-bridge \
  --start "$(date -u +'%Y-%m-%dT%H:%M:%SZ')" \
  --end   "$(date -v+1d -u +'%Y-%m-%dT%H:%M:%SZ')"
```

macOS will prompt; click Allow. Then: System Settings → Privacy & Security → Calendars — confirm `calendar-bridge` and `Terminal` (or the launchd-spawned process) are checked.

## "MediaRemote: symbol not found"

Apple changed `MRMediaRemoteGetNowPlayingInfo`'s signature in macOS 15.4+ in some builds. The CLI prints `null` and exits 0 when this happens, so the dashboard simply shows "Nothing playing." Workaround: install `media-control` (`brew install media-control`) and replace `tools/nowplaying` with a tiny shell wrapper around its JSON output.

## Voice agent: `whisper-cpp: command not found`

```sh
brew install whisper-cpp
which whisper-cpp   # set WHISPER_BIN in .env if it lives elsewhere
```

## Voice agent: silent recording

`sox -d` records from the system default input. Verify the Mac mini's default input is the right mic in System Settings → Sound. For a kiosk, a USB lavalier or boundary mic stays in range from a couch better than the built-in mics on a wall-mounted setup.

## Tailscale cert renewal

Caddy + Tailscale should renew automatically. If `https://stardust.<tailnet>.ts.net` fails:

```sh
sudo tailscale cert stardust.YOUR_TAILNET.ts.net
launchctl kickstart -k gui/$(id -u)/com.kt.dashboard.caddy
```

## Google Calendar push channels expired

Channels expire after 7 days. The dashboard renews them lazily on each fetch via `renewExpiringChannels()`. If they ever stop firing:

```sh
curl http://localhost:3000/api/calendar/events?days=1
# triggers a renew if any channel is within 24h of expiry
```

## Reset OAuth tokens

```sh
sqlite3 ~/home-dashboard/apps/web/data/dashboard.db \
  "DELETE FROM oauth_tokens WHERE provider = 'google';"
```

Then re-authorize at `/api/auth/google`.

## Display won't sleep / wakes randomly

The launchd display-sleep job runs at 23:30 and display-wake at 06:30. If macOS is overriding (Wake for network access, Bluetooth, etc.):

```sh
sudo pmset -a tcpkeepalive 0
sudo pmset -a womp 0
sudo pmset -a powernap 0
```
