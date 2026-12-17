"use client";
import { useEffect, useRef, useState } from "react";
import { rules } from "@/lib/activity-defs";
import { MEMORY_EMOJI, shuffle } from "@/lib/rounds";
import { useLearn } from "./LearnProvider";
import { DoneCard } from "./bits";

export function MemoryGame({ back }: { back: string }) {
  const L = useLearn();
  const r = rules(L.level);
  const [deck, setDeck] = useState<string[] | null>(null);
  const [up, setUp] = useState<number[]>([]);
  const [matched, setMatched] = useState<number[]>([]);
  const [peek, setPeek] = useState(false);
  const [lock, setLock] = useState(false);
  const [msg, setMsg] = useState("");
  const [done, setDone] = useState(false);
  const [session, setSession] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const e = shuffle(MEMORY_EMOJI).slice(0, r.pairs);
    setDeck(shuffle([...e, ...e])); setUp([]); setMatched([]); setLock(false); setMsg(""); setDone(false);
    setPeek(L.level === 1); // Level 1: look at the cards first, then press "I'm ready". No timer.
    L.record("memory", "started");
    return () => { if (timer.current) clearTimeout(timer.current); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session]);

  if (!deck) return <p className="note text-center">Getting ready…</p>;
  if (done) return <DoneCard title="Memory" back={back} onAgain={() => setSession((s) => s + 1)} />;

  function flip(k: number) {
    if (peek || lock || matched.includes(k) || up.includes(k)) return;
    const now = [...up, k];
    setUp(now);
    if (now.length === 2) {
      const [a, b] = now;
      if (deck![a] === deck![b]) {
        const m = [...matched, a, b];
        setMatched(m); setUp([]); setMsg(L.cheer("A pair! Yay!")); L.record("memory", "correct");
        if (m.length === deck!.length) { setDone(true); L.record("memory", "finished"); }
      } else {
        setLock(true); setMsg(L.oops("Good trying! Look again.")); L.record("memory", "retry");
        timer.current = setTimeout(() => { setUp([]); setLock(false); }, 1100);
      }
    }
  }

  const cols = deck.length <= 4 ? 2 : 4;
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center gap-5">
      <h1 className="card px-7 py-2 text-3xl">{peek ? "Look at the pictures" : "Find the pairs"}</h1>
      <div className="grid w-full gap-4" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, maxWidth: cols === 2 ? 300 : 560 }}>
        {deck.map((e, k) => {
          const shown = peek || up.includes(k) || matched.includes(k);
          return (
            <button key={k} onClick={() => flip(k)} aria-label={shown ? e : "Hidden card"}
              className="card flex aspect-square min-h-20 cursor-pointer items-center justify-center text-5xl"
              style={{ background: matched.includes(k) ? "var(--mint)" : shown ? "#fff" : "var(--lilac)", opacity: matched.includes(k) ? 0.6 : 1 }}>
              {shown ? e : "❔"}
            </button>
          );
        })}
      </div>
      {peek && <button className="btn btn-primary" onClick={() => setPeek(false)}>I&apos;m ready</button>}
      <div className="min-h-12" aria-live="polite">{msg && <p className={msg === "A pair!" ? "soft-ok" : "soft-err"}>{msg}</p>}</div>
    </div>
  );
}
