"use client";
import { useEffect, useState } from "react";
import { rules } from "@/lib/activity-defs";
import { pairItems, shuffle, type Item } from "@/lib/rounds";
import { useLearn } from "./LearnProvider";
import { DoneCard, ItemView, labelOf } from "./bits";

export function MatchGame({ back }: { back: string }) {
  const L = useLearn();
  const [items, setItems] = useState<Item[] | null>(null);
  const [right, setRight] = useState<Item[]>([]);
  const [sel, setSel] = useState<string | null>(null);
  const [matched, setMatched] = useState<string[]>([]);
  const [msg, setMsg] = useState("");
  const [done, setDone] = useState(false);
  const [session, setSession] = useState(0);

  useEffect(() => {
    const it = pairItems(L.level);
    setItems(shuffle(it)); setRight(shuffle(it)); setSel(null); setMatched([]); setMsg(""); setDone(false);
    L.record("match", "started");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session]);

  if (!items) return <p className="note text-center">Getting ready…</p>;
  if (done) return <DoneCard title="Matching" back={back} onAgain={() => setSession((s) => s + 1)} />;

  function tapRight(id: string) {
    if (matched.includes(id)) return;
    if (!sel) { setMsg("Tap one on the left first."); return; }
    if (sel === id) {
      const m = [...matched, id];
      setMatched(m); setSel(null); setMsg(L.cheer("You found a match!")); L.record("match", "correct");
      if (m.length === items!.length) { setDone(true); L.record("match", "finished"); }
    } else { setMsg(L.oops("Not a match. Try another!")); L.record("match", "retry"); }
  }

  const col = (list: Item[], onTap: (id: string) => void, isLeft: boolean) => (
    <div className="flex flex-col gap-4">
      {list.map((c) => {
        const m = matched.includes(c.id);
        return (
          <button key={c.id} aria-label={labelOf(c)} aria-pressed={isLeft && sel === c.id} disabled={m} onClick={() => onTap(c.id)}
            className="card flex min-h-28 cursor-pointer items-center justify-center p-3"
            style={{ background: m ? "var(--mint)" : isLeft && sel === c.id ? "var(--sky)" : "#fff", opacity: m ? 0.55 : 1, borderWidth: isLeft && sel === c.id ? 6 : 3 }}>
            <ItemView item={c} size={64} />
          </button>
        );
      })}
    </div>
  );

  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center gap-5">
      <h1 className="card px-7 py-2 text-3xl">Find the matching pairs</h1>
      <div className="grid w-full grid-cols-2 gap-8">
        {col(items, (id) => !matched.includes(id) && (setSel(id), setMsg("")), true)}
        {col(right, tapRight, false)}
      </div>
      <div className="min-h-12" aria-live="polite">{msg && <p className={/match!/.test(msg) ? "soft-ok" : "soft-err"}>{msg}</p>}</div>
    </div>
  );
}
