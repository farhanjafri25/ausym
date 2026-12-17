"use client";
import { useEffect, useState } from "react";
import { rules } from "@/lib/activity-defs";
import { makeRound, type Round } from "@/lib/rounds";
import { useLearn } from "./LearnProvider";
import { Dots, DoneCard, ItemView, labelOf } from "./bits";

export function ChoiceActivity({ activity, title, back }: { activity: string; title: string; back: string }) {
  const L = useLearn();
  const r = rules(L.level);
  const [rounds, setRounds] = useState<Round[] | null>(null);
  const [i, setI] = useState(0);
  const [wrong, setWrong] = useState<string[]>([]);
  const [solved, setSolved] = useState(false);
  const [msg, setMsg] = useState("");
  const [done, setDone] = useState(false);
  const [session, setSession] = useState(0);

  useEffect(() => {
    setRounds(Array.from({ length: r.rounds }, () => makeRound(activity, L.level)));
    setI(0); setWrong([]); setSolved(false); setDone(false); setMsg("");
    L.record(activity, "started");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session]);

  const round = rounds?.[i];
  useEffect(() => {
    if (round && r.autoSpeak) L.speak(round.say);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round]);

  if (!rounds || !round) return <p className="note text-center">Getting ready…</p>;
  if (done) return <DoneCard title={title} back={back} onAgain={() => setSession((s) => s + 1)} />;

  const glow = r.glowAfter > 0 && wrong.length >= r.glowAfter && !solved;

  function tap(id: string) {
    if (solved || wrong.includes(id) || !round) return;
    if (id === round.answer) {
      setSolved(true); setMsg(L.cheer()); L.record(activity, "correct");
    } else {
      setWrong((w) => [...w, id]); setMsg(L.oops()); L.record(activity, "retry");
    }
  }
  function next() {
    if (i + 1 < rounds!.length) { setI(i + 1); setWrong([]); setSolved(false); setMsg(""); }
    else { setDone(true); L.record(activity, "finished"); }
  }

  const v = round.visual;
  return (
    <div className="mx-auto flex max-w-3xl flex-col items-center gap-6">
      <Dots total={rounds.length} at={i} />
      <div className="card flex w-full flex-col items-center gap-5 p-6">
        <div className="flex items-center gap-3">
          <h1 className="text-center text-3xl sm:text-4xl">{round.prompt}</h1>
          <button className="btn min-h-12 px-4" onClick={() => L.speak(round.say)} aria-label="Hear it again">🔊</button>
        </div>
        {v?.type === "items" && (
          <div className="flex flex-wrap justify-center gap-2" aria-label={`${v.n} items`}>
            {Array.from({ length: v.n }).map((_, k) => <span key={k} className="text-6xl" aria-hidden>{v.emoji}</span>)}
          </div>
        )}
        {v?.type === "sum" && (
          <div className="flex flex-wrap items-center justify-center gap-4 text-6xl" aria-hidden>
            <span className="flex flex-wrap justify-center gap-1">{Array.from({ length: v.a }).map((_, k) => <span key={k}>{v.emoji}</span>)}</span>
            <span className="font-extrabold">+</span>
            <span className="flex flex-wrap justify-center gap-1">{Array.from({ length: v.b }).map((_, k) => <span key={k}>{v.emoji}</span>)}</span>
          </div>
        )}
        {v?.type === "big" && <div className="font-extrabold" style={{ fontSize: v.text.length > 2 ? 72 : 110, lineHeight: 1 }}>{v.text}</div>}
      </div>

      <div className="grid w-full gap-4" style={{ gridTemplateColumns: `repeat(${round.cols}, minmax(0, 1fr))` }}>
        {round.choices.map((c) => {
          const isAns = c.id === round.answer;
          const faded = wrong.includes(c.id) || (solved && !isAns);
          return (
            <button key={c.id} onClick={() => tap(c.id)} aria-label={labelOf(c)} disabled={faded}
              className={`card flex min-h-36 cursor-pointer items-center justify-center p-4 transition-opacity ${(glow && isAns) ? "glow" : ""} ${faded ? "opacity-30" : ""}`}
              style={solved && isAns ? { background: "var(--mint)" } : undefined}>
              <ItemView item={c} />
            </button>
          );
        })}
      </div>

      <div className="flex min-h-16 flex-col items-center gap-3" aria-live="polite">
        {msg && <p className={solved ? "soft-ok" : "soft-err"}>{msg}</p>}
        {solved && <button className="btn btn-primary" onClick={next}>{i + 1 < rounds.length ? "Next" : "Finish"}</button>}
      </div>
    </div>
  );
}
