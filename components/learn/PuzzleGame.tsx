"use client";
import { useEffect, useState } from "react";
import { rules } from "@/lib/activity-defs";
import { shuffle } from "@/lib/rounds";
import { useLearn } from "./LearnProvider";
import { DoneCard } from "./bits";

function SceneArt() {
  return (
    <g>
      <rect width="300" height="300" fill="#BFE3FA" />
      <circle cx="240" cy="55" r="32" fill="#FFD95A" />
      <ellipse cx="70" cy="62" rx="40" ry="16" fill="#fff" /><ellipse cx="105" cy="52" rx="28" ry="14" fill="#fff" />
      <ellipse cx="80" cy="300" rx="190" ry="90" fill="#9ED8A7" /><ellipse cx="250" cy="310" rx="150" ry="80" fill="#7CC98B" />
      <rect x="95" y="150" width="110" height="90" fill="#F7B785" stroke="#2B3A4A" strokeWidth="4" />
      <polygon points="85,152 150,95 215,152" fill="#E57373" stroke="#2B3A4A" strokeWidth="4" strokeLinejoin="round" />
      <rect x="135" y="185" width="32" height="55" fill="#8D6E63" stroke="#2B3A4A" strokeWidth="3" />
      <rect x="108" y="168" width="22" height="22" fill="#FFF3C4" stroke="#2B3A4A" strokeWidth="3" /><rect x="172" y="168" width="22" height="22" fill="#FFF3C4" stroke="#2B3A4A" strokeWidth="3" />
      <rect x="244" y="190" width="14" height="50" fill="#8D6E63" /><circle cx="251" cy="178" r="30" fill="#4CAF50" stroke="#2B3A4A" strokeWidth="3" />
      <circle cx="30" cy="250" r="7" fill="#F06292" /><circle cx="52" cy="262" r="7" fill="#FFD95A" /><circle cx="14" cy="272" r="7" fill="#fff" />
    </g>
  );
}

function Piece({ idx, rows, cols, w, h, ghost = false }: { idx: number; rows: number; cols: number; w: number; h: number; ghost?: boolean }) {
  const cw = 300 / cols, ch = 300 / rows;
  return (
    <svg width={w} height={h} viewBox={`${(idx % cols) * cw} ${Math.floor(idx / cols) * ch} ${cw} ${ch}`} preserveAspectRatio="none" style={{ opacity: ghost ? 0.22 : 1, display: "block" }} aria-hidden>
      <SceneArt />
    </svg>
  );
}

export function PuzzleGame({ back }: { back: string }) {
  const L = useLearn();
  const r = rules(L.level);
  const [rows, cols] = r.puzzleGrid;
  const total = rows * cols;
  const [tray, setTray] = useState<number[] | null>(null);
  const [placed, setPlaced] = useState<number[]>([]);
  const [sel, setSel] = useState<number | null>(null);
  const [msg, setMsg] = useState("");
  const [done, setDone] = useState(false);
  const [session, setSession] = useState(0);

  useEffect(() => {
    setTray(shuffle(Array.from({ length: total }, (_, i) => i))); setPlaced([]); setSel(null); setMsg(""); setDone(false);
    L.record("puzzle", "started");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session]);

  if (!tray) return <p className="note text-center">Getting ready…</p>;
  if (done) return <DoneCard title="Puzzle" back={back} onAgain={() => setSession((s) => s + 1)} />;

  const board = 340, cw = board / cols, ch = board / rows;
  function tapSlot(slot: number) {
    if (placed.includes(slot)) return;
    if (sel === null) { setMsg("Tap a piece first."); return; }
    if (sel === slot) {
      const p = [...placed, slot];
      setPlaced(p); setSel(null); setMsg(L.cheer("It fits! Hooray!")); L.record("puzzle", "correct");
      if (p.length === total) { setDone(true); L.record("puzzle", "finished"); }
    } else { setMsg(L.oops("Good trying! Try another spot.")); L.record("puzzle", "retry"); }
  }

  return (
    <div className="mx-auto flex max-w-3xl flex-col items-center gap-5">
      <h1 className="card px-7 py-2 text-3xl">Put the picture together</h1>
      <div className="flex flex-wrap items-start justify-center gap-8">
        <div className="relative border-[3px] border-[var(--ink)] bg-white" style={{ width: board + 6, height: board + 6 }} role="group" aria-label="Puzzle board">
          <div className="grid" style={{ gridTemplateColumns: `repeat(${cols}, ${cw}px)`, gridTemplateRows: `repeat(${rows}, ${ch}px)` }}>
            {Array.from({ length: total }).map((_, slot) => (
              <button key={slot} onClick={() => tapSlot(slot)} aria-label={placed.includes(slot) ? "Filled" : `Empty spot ${slot + 1}`}
                className="border border-dashed border-[#8aa0b5] p-0" style={{ width: cw, height: ch, cursor: "pointer" }}>
                {placed.includes(slot) ? <Piece idx={slot} rows={rows} cols={cols} w={cw} h={ch} /> : r.puzzleGhost ? <Piece idx={slot} rows={rows} cols={cols} w={cw} h={ch} ghost /> : null}
              </button>
            ))}
          </div>
        </div>
        <div className="flex max-w-[260px] flex-wrap justify-center gap-3" role="group" aria-label="Puzzle pieces">
          {tray.filter((p) => !placed.includes(p)).map((p) => (
            <button key={p} onClick={() => { setSel(p); setMsg(""); }} aria-pressed={sel === p} aria-label={`Piece ${p + 1}`}
              className="card p-1" style={{ borderWidth: sel === p ? 6 : 3, background: sel === p ? "var(--sky)" : "#fff", cursor: "pointer" }}>
              <Piece idx={p} rows={rows} cols={cols} w={Math.min(cw, 110)} h={Math.min(ch, 110)} />
            </button>
          ))}
        </div>
      </div>
      <div className="min-h-12" aria-live="polite">{msg && <p className={msg === "It fits!" ? "soft-ok" : "soft-err"}>{msg}</p>}</div>
    </div>
  );
}
