import { EventEmitter } from "node:events";

export type Channel =
  | "calendar"
  | "todos"
  | "groceries"
  | "traffic"
  | "music"
  | "home"
  | "voice"
  | "theme"
  | "tick";

export type SseMessage = { channel: Channel; data: unknown };

class Bus extends EventEmitter {}

const globalKey = Symbol.for("@hd/sse.bus");
const g = globalThis as { [k: symbol]: Bus | undefined };
export const bus: Bus = g[globalKey] ?? (g[globalKey] = new Bus());
bus.setMaxListeners(64);

export function publish(channel: Channel, data: unknown) {
  bus.emit("msg", { channel, data } satisfies SseMessage);
}

export function subscribe(handler: (m: SseMessage) => void) {
  bus.on("msg", handler);
  return () => bus.off("msg", handler);
}
