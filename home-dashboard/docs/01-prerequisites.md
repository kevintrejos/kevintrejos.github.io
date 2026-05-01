# 01 — Prerequisites

## Hardware

- Apple Silicon Mac mini (M1 or later) — runs the dashboard 24/7.
- 50" TV with HDMI input, mounted in line of sight to wherever you'll speak from.
- HDMI cable from the Mac mini to the TV. No touch input — interactivity is voice-only on the TV; the phone web view at `/m` provides everything else.
- (Recommended) Ecobee Smart Thermostat Premium — has built-in remote sensors and works with Home Assistant via OAuth.

## Accounts you need

- A **personal** Gmail you control. Both work calendars get shared into this account; the dashboard OAuths only into the personal one. **Do not sign the Mac mini's Calendar.app or Chrome into your work Workspace account.**
- Google Cloud project with **Calendar API** and **Routes API** enabled (free tier covers personal use).
- Asana account — generate a Personal Access Token at https://app.asana.com/0/my-apps.
- Linear account — generate a Personal API Key at Settings → API.
- Spotify Developer account — create an app at https://developer.spotify.com/dashboard.
- Pirate Weather account — free key at https://pirateweather.net.
- Anthropic API key — https://console.anthropic.com.
- Tailscale account — already installed on the Mac mini, with HTTPS certs enabled in admin DNS.

## CLI tools

These get installed by `infra/setup.sh`, but you can pre-install:

```sh
brew install node@22 caddy hammerspoon sox whisper-cpp tailscale docker-compose
```

Whisper.cpp model — download once:

```sh
mkdir -p ~/.whisper
curl -L -o ~/.whisper/ggml-small.en-q5_1.bin \
  https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-small.en-q5_1.bin
```
