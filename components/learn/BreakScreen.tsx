"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Avatar } from "@/components/Avatar";
import { useLearn } from "./LearnProvider";

/** A calm breathing break: the child's animal sits in a circle that slowly grows (in) and shrinks (out). */
export function BreakScreen() {
  const L = useLearn();
  const [inhale, setInhale] = useState(true);
  useEffect(() => {
    const t = setInterval(() => setInhale((v) => !v), 4000); // 4 seconds in, 4 seconds out
    return () => clearInterval(t);
  }, []);
  return (
    <div className="card mx-auto flex max-w-xl flex-col items-center gap-5 p-8 text-center sm:p-12" style={{ background: "#EAF4FB" }}>
      <div className="flex h-56 w-56 items-center justify-center">
        <div className="breath flex h-44 w-44 items-center justify-center rounded-full border-[3px] border-[var(--ink)] bg-[var(--sky)]" aria-hidden>
          <Avatar kind={L.avatar} size={104} />
        </div>
      </div>
      <p className="title" role="status" aria-live="polite">{inhale ? "Breathe in…" : "Breathe out…"}</p>
      <h1 className="text-xl font-extrabold text-[#4b5b6b]">Break time</h1>
      <p className="note text-lg">Take as long as you need. Watch the circle and breathe with it.</p>
      <Link href={`/learn/${L.childId}`} className="btn btn-primary">I&apos;m ready</Link>
    </div>
  );
}
