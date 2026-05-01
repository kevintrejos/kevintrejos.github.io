# 03 — OAuth & API keys

## Google Calendar (personal account, with shared work calendars)

### Step 1: Share work calendars to your personal Gmail

In your **work** Google Calendar (in a browser, NOT signed into the Mac mini):
1. Open Google Calendar → "My calendars" → hover your work calendar → ⋮ → Settings and sharing.
2. Under "Share with specific people or groups", add your **personal** Gmail with permission "See all event details".
3. Repeat for any other work calendars you want to display.
4. If your employer's policy blocks external sharing, use the iCal fallback below.

### Step 2: Create the Google Cloud OAuth client

1. https://console.cloud.google.com → New Project ("Polymorphic Stardust").
2. Enable APIs: Calendar API, Routes API.
3. APIs & Services → Credentials → Create OAuth client ID → Web application.
4. Authorized redirect URI: `http://localhost:3000/api/auth/google/callback` (and your tailnet hostname callback if you want to authorize over Tailscale).
5. Copy the client ID and secret into `.env` as `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`.
6. Restart the web service. Visit `http://localhost:3000/api/auth/google` once on the Mac mini, sign in as your **personal** Gmail, accept the scopes. The refresh token persists in SQLite.

### Step 3: Mark which calendars are work

Set `WORK_CALENDAR_OWNERS` in `.env` to a comma-separated list of substrings that uniquely match the work calendar IDs (e.g. `your.name@employer.com`). The dashboard tags these as `google-work`.

### iCal fallback (only if Step 1 is blocked)

```
CALENDAR_WORK_MODE=ical
WORK_CALENDAR_ICAL_URLS=https://calendar.google.com/calendar/ical/.../basic.ics,https://...
```

In each work Google Calendar, find: Settings for my calendars → [calendar] → Integrate calendar → "Secret address in iCal format". Paste those URLs above. Note: Google's iCal feed refreshes every few hours, so newly added work events lag behind reality.

## Spotify

1. https://developer.spotify.com/dashboard → Create app.
2. Redirect URI: `http://localhost:3000/api/auth/spotify/callback`.
3. Copy client ID/secret into `.env`.
4. Visit `http://localhost:3000/api/auth/spotify` once. Accept the scopes.

## Asana

1. https://app.asana.com/0/my-apps → Personal access token → Create.
2. Copy into `.env` as `ASANA_PAT`.
3. Find your user GID and workspace GID:
   ```sh
   curl -H "Authorization: Bearer $ASANA_PAT" https://app.asana.com/api/1.0/users/me
   ```
   The `gid` is your user GID; pull the workspace GID from `workspaces[0].gid`.

## Linear

1. Linear → Settings → API → Personal API keys → Create.
2. Copy into `.env` as `LINEAR_API_KEY`.
3. Find your team ID:
   ```sh
   curl -X POST https://api.linear.app/graphql \
     -H "Authorization: $LINEAR_API_KEY" \
     -H "Content-Type: application/json" \
     -d '{"query":"{ teams { nodes { id name } } }"}'
   ```
   Copy the relevant team's `id` into `LINEAR_TEAM_ID`.

## Pirate Weather

https://pirateweather.net → sign up → API key → paste into `PIRATE_WEATHER_API_KEY`.

## Anthropic

https://console.anthropic.com → API keys → Create. Paste into `ANTHROPIC_API_KEY`.

## Google Maps Routes API

Same Google Cloud project as Calendar. APIs & Services → Credentials → Create API key → restrict to Routes API. Paste into `GOOGLE_MAPS_API_KEY`.
