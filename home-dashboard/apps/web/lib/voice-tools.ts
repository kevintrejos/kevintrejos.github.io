import "server-only";
import type Anthropic from "@anthropic-ai/sdk";
import * as asana from "@/lib/integrations/asana";
import * as linear from "@/lib/integrations/linear";
import * as gcal from "@/lib/integrations/google-calendar";
import { setThermostat, callServicePublic } from "@/lib/integrations/home-assistant";
import { sendMediaKey } from "@/lib/integrations/nowplaying-mac";
import { spotifyPlayQuery } from "@/lib/integrations/spotify";
import { db } from "@/lib/db";
import { groceries } from "@/lib/db/schema";

export const SYSTEM_PROMPT = `You are the voice agent for a home dashboard. \
You receive a single short utterance from the user (already transcribed). \
Pick exactly one tool to call when the user is requesting an action. \
Pick zero tools and respond in plain text when the user is asking a question \
that the dashboard already shows. \
Speak in short confirmations: "added", "set to 68", "playing". \
Default to the user's personal Asana for casual to-dos; only use Linear when \
the language is engineering-flavored ("ship", "PR", "deploy", "bug", "issue"). \
For grocery items, always use add_grocery, not a todo.`;

type Tool = Anthropic.Tool;

export const voiceTools: Tool[] = [
  {
    name: "add_todo",
    description: "Create a personal task in Asana (default) or an engineering issue in Linear.",
    input_schema: {
      type: "object",
      properties: {
        title: { type: "string", description: "Short task description." },
        due: {
          type: "string",
          description: "ISO 8601 datetime if the user said 'tomorrow', 'Friday', etc. Omit otherwise.",
        },
        source: { type: "string", enum: ["asana", "linear"], description: "Default: asana." },
      },
      required: ["title"],
    },
  },
  {
    name: "add_grocery",
    description: "Add an item to the household grocery list. Use for any food/household item.",
    input_schema: {
      type: "object",
      properties: { item: { type: "string", description: "e.g. 'milk', 'paper towels'." } },
      required: ["item"],
    },
  },
  {
    name: "create_event",
    description: "Create a calendar event on the personal Google Calendar.",
    input_schema: {
      type: "object",
      properties: {
        title: { type: "string" },
        start: { type: "string", description: "ISO 8601 datetime." },
        end: { type: "string", description: "ISO 8601 datetime." },
        location: { type: "string" },
        notes: { type: "string" },
      },
      required: ["title", "start", "end"],
    },
  },
  {
    name: "set_thermostat",
    description: "Set the home thermostat target temperature in Fahrenheit.",
    input_schema: {
      type: "object",
      properties: {
        setpoint: { type: "number", minimum: 50, maximum: 90 },
        mode: { type: "string", enum: ["heat", "cool", "auto", "off"] },
      },
      required: ["setpoint"],
    },
  },
  {
    name: "play_music",
    description: "Play a song, artist, album, or playlist by free-text query (Spotify).",
    input_schema: {
      type: "object",
      properties: { query: { type: "string", description: "e.g. 'songs by Mitski', 'Discover Weekly'." } },
      required: ["query"],
    },
  },
  {
    name: "music_control",
    description: "Pause, resume, skip, or go back. Use the active source (Spotify or system).",
    input_schema: {
      type: "object",
      properties: {
        action: { type: "string", enum: ["pause", "play", "toggle", "next", "previous"] },
      },
      required: ["action"],
    },
  },
  {
    name: "home_action",
    description: "Generic Home Assistant service call for lights, fans, etc. Use sparingly.",
    input_schema: {
      type: "object",
      properties: {
        domain: { type: "string", description: "e.g. 'light', 'switch'." },
        service: { type: "string", description: "e.g. 'turn_on', 'turn_off'." },
        entity_id: { type: "string", description: "Specific HA entity id." },
      },
      required: ["domain", "service", "entity_id"],
    },
  },
];

export async function executeTool(
  name: string,
  input: unknown,
): Promise<unknown> {
  switch (name) {
    case "add_todo": {
      const { title, due, source } = input as { title: string; due?: string; source?: "asana" | "linear" };
      return source === "linear"
        ? linear.createTodo(title, due)
        : asana.createTodo(title, due);
    }
    case "add_grocery": {
      const { item } = input as { item: string };
      const [row] = await db.insert(groceries).values({ title: item, purchased: 0 }).returning();
      return row;
    }
    case "create_event": {
      const { title, start, end, location, notes } = input as {
        title: string; start: string; end: string; location?: string; notes?: string;
      };
      return gcal.createEvent({
        title,
        start: new Date(start),
        end: new Date(end),
        location,
        notes,
      });
    }
    case "set_thermostat": {
      const { setpoint, mode } = input as { setpoint: number; mode?: "heat" | "cool" | "auto" | "off" };
      await setThermostat(setpoint, mode);
      return { setpoint, mode: mode ?? null };
    }
    case "play_music": {
      const { query } = input as { query: string };
      await spotifyPlayQuery(query);
      return { query };
    }
    case "music_control": {
      const { action } = input as { action: "pause" | "play" | "toggle" | "next" | "previous" };
      await sendMediaKey(action);
      return { action };
    }
    case "home_action": {
      const { domain, service, entity_id } = input as { domain: string; service: string; entity_id: string };
      await callServicePublic(domain, service, { entity_id });
      return { domain, service, entity_id };
    }
    default:
      throw new Error(`unknown tool: ${name}`);
  }
}
