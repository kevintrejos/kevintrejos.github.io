# 04 — Home Assistant + Ecobee

Home Assistant runs in Docker on the Mac mini, exposed only to localhost (and the tailnet via Caddy if you want phone access).

## 1. Boot Home Assistant

```sh
cd ~/home-dashboard/infra
docker compose up -d
```

First boot takes ~3 minutes. Browse to `http://localhost:8123` and create the admin account.

## 2. Add the Ecobee integration

1. Settings → Devices & Services → Add Integration → Ecobee.
2. Sign in with your ecobee.com account, authorize.
3. The thermostat, remote sensors, and weather appear as entities.

## 3. Generate a long-lived token

Profile (bottom-left avatar) → Long-Lived Access Tokens → Create. Copy into `.env`:

```
HASS_URL=http://localhost:8123
HASS_TOKEN=<paste>
HASS_CLIMATE_ENTITY=climate.your_thermostat_entity_id
HASS_INSIDE_TEMP_ENTITY=sensor.living_room_temperature
HASS_OUTSIDE_TEMP_ENTITY=sensor.outdoor_temperature   # from Ecobee weather
```

To find entity IDs: Developer Tools → States.

## 4. Sanity-check from the dashboard

```sh
curl http://localhost:3000/api/home/temperature
```

Should return `{ insideTempF, setpointF, mode, hvacAction, ... }`.

## 5. Voice setpoint test

With the dashboard running and Hammerspoon active:

> Cmd+Shift+Space — "Set the thermostat to sixty-eight."

The dashboard should speak "Set to 68" and the Ecobee app should reflect the new setpoint within a few seconds.
