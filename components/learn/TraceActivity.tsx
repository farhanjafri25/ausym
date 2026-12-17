"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { rules } from "@/lib/activity-defs";
import { LETTERS_UP, shuffle } from "@/lib/rounds";
import { useLearn } from "./LearnProvider";
import { Dots, DoneCard } from "./bits";

type Task = { text: string; say: string; prompt: string };

function tasks(level: number, name: string, n: number): Task[] {
  const letter = (c: string): Task => ({ text: c, say: `Trace the letter ${c}`, prompt: `Trace the letter ${c}` });
  if (level === 1) return shuffle(["I", "L", "T", "O", "C", "H"]).slice(0, n).map(letter);
  if (level === 2) return shuffle(LETTERS_UP.slice(0, 13)).slice(0, n).map(letter);
  if (level === 3) return shuffle(LETTERS_UP).slice(0, n).map((c) => letter(Math.random() < 0.5 ? c : c.toLowerCase()));
  const out: Task[] = [{ text: name, say: "Write your name", prompt: `Write your name: ${name}` }];
  shuffle("abcdefghijklmnopqrstuvwxyz123456789".split("")).slice(0, n - 1).forEach((c) => out.push({ text: c, say: `Write ${c}`, prompt: `Write ${c}` }));
  return out;
}

export function TraceActivity({ back }: { back: string }) {
  const L = useLearn();
  const r = rules(L.level);
  const ref = useRef<HTMLCanvasElement>(null);
  const [list, setList] = useState<Task[] | null>(null);
  const [i, setI] = useState(0);
  const [msg, setMsg] = useState("");
  const [saved, setSaved] = useState(false);
  const [done, setDone] = useState(false);
  const [session, setSession] = useState(0);
  const drawing = useRef(false);
  const touched = useRef(false);

  useEffect(() => {
    setList(tasks(L.level, L.name, r.rounds)); setI(0); setMsg(""); setSaved(false); setDone(false);
    L.record("trace", "started");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session]);

  const paintGuide = useCallback(() => {
    const c = ref.current, t = list?.[i];
    if (!c || !t) return;
    const g = c.getContext("2d")!;
    g.clearRect(0, 0, c.width, c.height);
    touched.current = false;
    if (r.traceGuide === "none") return;
    const size = Math.min(330, (c.width - 60) / Math.max(1, t.text.length * 0.62));
    g.font = `800 ${size}px Nunito, system-ui, sans-serif`;
    g.textAlign = "center"; g.textBaseline = "middle";
    const x = c.width / 2, y = c.height / 2 + size * 0.04;
    if (r.traceGuide === "bold") { g.fillStyle = "rgba(31,78,140,.22)"; g.fillText(t.text, x, y); }
    if (r.traceGuide === "dotted") { g.setLineDash([2, 14]); g.lineCap = "round"; g.lineWidth = 7; g.strokeStyle = "rgba(31,78,140,.65)"; g.strokeText(t.text, x, y); g.setLineDash([]); }
    if (r.traceGuide === "faint") { g.fillStyle = "rgba(31,78,140,.1)"; g.fillText(t.text, x, y); }
  }, [list, i, r.traceGuide]);

  useEffect(() => { paintGuide(); if (list?.[i] && r.autoSpeak) L.speak(list[i].say); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [list, i]);

  if (!list) return <p className="note text-center">Getting ready…</p>;
  if (done) return <DoneCard title="Trace and write" back={back} onAgain={() => setSession((s) => s + 1)} />;

  const pos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const c = ref.current!, b = c.getBoundingClientRect();
    return { x: ((e.clientX - b.left) / b.width) * c.width, y: ((e.clientY - b.top) / b.height) * c.height };
  };
  const down = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (saved) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drawing.current = true; touched.current = true;
    const g = ref.current!.getContext("2d")!, p = pos(e);
    g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x + 0.01, p.y + 0.01);
    g.lineWidth = 16; g.lineCap = "round"; g.lineJoin = "round"; g.strokeStyle = "#1F4E8C"; g.setLineDash([]); g.stroke();
  };
  const move = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current) return;
    const g = ref.current!.getContext("2d")!, p = pos(e);
    g.lineTo(p.x, p.y); g.stroke();
  };
  const up = () => { drawing.current = false; };

  function doneOne() {
    if (!touched.current) { setMsg("Have a go with your finger or the mouse, then press Done."); return; }
    setSaved(true); setMsg(L.cheer()); L.record("trace", "correct");
  }
  function next() {
    if (i + 1 < list!.length) { setI(i + 1); setMsg(""); setSaved(false); }
    else { setDone(true); L.record("trace", "finished"); }
  }

  return (
    <div className="mx-auto flex max-w-3xl flex-col items-center gap-5">
      <Dots total={list.length} at={i} />
      <div className="flex items-center gap-3">
        <h1 className="text-center text-3xl sm:text-4xl">{list[i].prompt}</h1>
        <button className="btn min-h-12 px-4" onClick={() => L.speak(list[i].say)} aria-label="Hear it again">🔊</button>
      </div>
      <canvas ref={ref} width={720} height={400} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
        className="card w-full" style={{ touchAction: "none", cursor: "crosshair", maxHeight: 400 }} aria-label="Drawing area" />
      <div className="flex flex-wrap justify-center gap-3">
        <button className="btn" onClick={paintGuide} disabled={saved}>Start again</button>
        {!saved ? <button className="btn btn-primary" onClick={doneOne}>Done</button> : <button className="btn btn-primary" onClick={next}>{i + 1 < list.length ? "Next" : "Finish"}</button>}
      </div>
      <div className="min-h-12" aria-live="polite">{msg && <p className={saved ? "soft-ok" : "soft-err"}>{msg}</p>}</div>
    </div>
  );
}
