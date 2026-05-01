#!/usr/bin/env tsx
import { spawn, execFile } from "node:child_process";
import { promisify } from "node:util";
import { mkdtemp, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fetch } from "undici";

const exec = promisify(execFile);

const DASHBOARD_URL = process.env.DASHBOARD_URL ?? "http://localhost:3000";
const WHISPER_BIN = process.env.WHISPER_BIN ?? "whisper-cpp";
const WHISPER_MODEL =
  process.env.WHISPER_MODEL ?? `${os.homedir()}/.whisper/ggml-small.en-q5_1.bin`;
const SOX_BIN = process.env.SOX_BIN ?? "sox";

async function main() {
  const tmp = await mkdtemp(path.join(os.tmpdir(), "voice-"));
  const wav = path.join(tmp, "in.wav");

  try {
    await record(wav);
    const transcript = (await transcribe(wav)).trim();
    if (!transcript) {
      await say("I didn't hear anything.");
      return;
    }
    process.stderr.write(`> ${transcript}\n`);

    const r = await fetch(`${DASHBOARD_URL}/api/voice/intent`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ transcript }),
    });
    if (!r.ok) {
      const text = await r.text();
      await say("Something went wrong.");
      process.stderr.write(`intent error: ${r.status} ${text}\n`);
      return;
    }
    const { spoken } = (await r.json()) as { spoken: string };
    await say(spoken);
  } finally {
    await rm(tmp, { recursive: true, force: true });
  }
}

function record(out: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const proc = spawn(SOX_BIN, [
      "-d",
      "-r", "16000",
      "-b", "16",
      "-c", "1",
      out,
      "silence", "1", "0.1", "1%", "1", "1.5", "1%",
    ]);
    proc.on("error", reject);
    proc.on("close", (code) => (code === 0 ? resolve() : reject(new Error(`sox ${code}`))));
  });
}

async function transcribe(wav: string): Promise<string> {
  const { stdout } = await exec(WHISPER_BIN, [
    "-m", WHISPER_MODEL,
    "-l", "en",
    "-nt",
    "-np",
    "-f", wav,
  ]);
  return stdout.replace(/\[[^\]]*\]/g, "").trim();
}

async function say(text: string): Promise<void> {
  await exec("say", ["-v", process.env.TTS_VOICE ?? "Samantha", text]);
}

main().catch((err) => {
  process.stderr.write(`voice-agent error: ${err}\n`);
  process.exit(1);
});
