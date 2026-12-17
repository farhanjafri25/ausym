"use client";
import { useEffect, useState } from "react";
import { rules } from "@/lib/activity-defs";
import { SPEECH_CATEGORIES, STARTERS, type Tile } from "@/lib/speech-data";
import { useLearn } from "./LearnProvider";

export function SpeechBoard({ words }: { words: string[] }) {
  const L = useLearn();
  const r = rules(L.level);
  const [cat, setCat] = useState("feelings");
  const [strip, setStrip] = useState<string[]>([]);
  const [typed, setTyped] = useState("");
  const [msg, setMsg] = useState("");

  useEffect(() => { L.record("speech", "started"); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);

  const cats = [...SPEECH_CATEGORIES.map((c) => ({ key: c.key, title: c.title, bg: c.bg, tiles: c.tiles.slice(0, r.speechTiles) as Tile[] })),
    ...(words.length ? [{ key: "mine", title: "My words", bg: "var(--peach)", tiles: words.map((w) => ({ word: w, emoji: "⭐" })) as Tile[] }] : [])];
  const current = cats.find((c) => c.key === cat) ?? cats[0];

  const add = (w: string) => { setStrip((s) => [...s, w].slice(-8)); L.say(w, "talk"); setMsg(""); };
  const sayAll = () => {
    if (!strip.length) { setMsg("Tap some pictures first."); return; }
    L.speakWords(strip, "cheer"); L.record("speech", "correct"); setMsg("You said it!");
  };
  const sayTyped = () => {
    const t = typed.trim(); if (!t) return;
    L.say(t, "cheer"); L.record("speech", "correct"); setMsg("You said it!"); setTyped("");
  };

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-5">
      <h1 className="card self-start px-7 py-2 text-3xl">Speech board</h1>

      <div className="card flex min-h-28 flex-wrap items-center gap-3 p-4" aria-live="polite" aria-label="My sentence">
        {strip.length === 0 && <span className="note text-lg">Tap pictures to build a sentence.</span>}
        {strip.map((w, k) => <span key={k} className="rounded-2xl border-[3px] border-[var(--ink)] bg-[var(--sky)] px-4 py-2 text-2xl font-extrabold">{w}</span>)}
        <span className="flex-1" />
        <button className="btn btn-primary" onClick={sayAll}>🔊 Say it</button>
        <button className="btn" onClick={() => { setStrip([]); setMsg(""); }}>Clear</button>
      </div>
      {msg && <p className={msg === "You said it!" ? "soft-ok self-start" : "soft-err self-start"} role="status">{msg}</p>}

      {r.starters && (
        <div className="flex flex-wrap gap-3" role="group" aria-label="Starters">
          {STARTERS.map((s) => <button key={s} className="chip" onClick={() => add(s)}>{s}</button>)}
        </div>
      )}

      {L.comm.includes("Types") && (
        <form className="flex gap-3" onSubmit={(e) => { e.preventDefault(); sayTyped(); }}>
          <input className="field" value={typed} onChange={(e) => setTyped(e.target.value)} placeholder="Type something to say" aria-label="Type something to say" maxLength={80} />
          <button className="btn btn-primary">Say</button>
        </form>
      )}

      <div className="flex flex-wrap gap-3" role="tablist" aria-label="Word groups">
        {cats.map((c) => (
          <button key={c.key} role="tab" aria-selected={c.key === current.key} onClick={() => setCat(c.key)}
            className="chip" style={{ background: c.key === current.key ? c.bg : "#fff", borderWidth: c.key === current.key ? 5 : 3 }}>{c.title}</button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {current.tiles.map((t) => (
          <button key={t.word} onClick={() => add(t.word)} className="card tile min-h-36" style={{ background: current.bg }} aria-label={t.word}>
            <span className="text-6xl" aria-hidden>{t.emoji}</span>
            <span className="text-2xl font-extrabold">{t.word}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
