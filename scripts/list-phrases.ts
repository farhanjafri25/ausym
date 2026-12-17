/** Collects every line the app speaks and writes scripts/phrases.json plus public/audio/manifest.json.
 *  Run:  npx tsx scripts/list-phrases.ts   then   python3 scripts/make-voice.py */
import { createHash } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import { ACTIVITIES } from "../lib/activity-defs";
import { makeRound } from "../lib/rounds";
import { FIXED_PHRASES, norm } from "../lib/phrases";
import { SPEECH_CATEGORIES, STARTERS } from "../lib/speech-data";

const found = new Map<string, string>(); // key -> text to synthesise
const add = (text: string, synth = text) => { const k = norm(text); if (!found.has(k)) found.set(k, synth); };

FIXED_PHRASES.forEach((t) => add(t));

// Choice activities: sample every level many times; the possibilities are small, so this covers them all.
for (const a of ACTIVITIES.filter((x) => x.kind === "choice")) {
  for (let level = 1; level <= 4; level++) for (let i = 0; i < 800; i++) add(makeRound(a.key, level).say);
}

// Tracing letters and numbers. A lone letter is spelled in capitals so the voice says its name, not "a".
const letterSynth = (t: string) => t.replace(/(letter )([a-z])$/i, (_, p, c) => p + c.toUpperCase());
for (const c of "ABCDEFGHIJKLMNOPQRSTUVWXYZ") { add(`Trace the letter ${c}`); add(`Trace the letter ${c.toLowerCase()}`, letterSynth(`Trace the letter ${c.toLowerCase()}`)); }
for (const c of "abcdefghijklmnopqrstuvwxyz123456789") add(`Write ${c}`, c >= "a" && c <= "z" ? `Write ${c.toUpperCase()}` : `Write ${c}`);

// Speech board words, sentence starters.
SPEECH_CATEGORIES.forEach((c) => c.tiles.forEach((t) => add(t.word)));
STARTERS.forEach((s) => add(s));

const rows = [...found].map(([key, text]) => ({ key, text, file: createHash("sha1").update(key).digest("hex").slice(0, 12) + ".mp3" }));
mkdirSync("public/audio", { recursive: true });
writeFileSync("scripts/phrases.json", JSON.stringify(rows, null, 1));
writeFileSync("public/audio/manifest.json", JSON.stringify(Object.fromEntries(rows.map((r) => [r.key, r.file]))));
console.log(`${rows.length} phrases, ${rows.reduce((n, r) => n + r.text.length, 0)} characters`);
