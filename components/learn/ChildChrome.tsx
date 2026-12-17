"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Avatar } from "@/components/Avatar";
import { useLearn } from "./LearnProvider";

export function ChildHeader() {
  const L = useLearn();
  return (
    <header className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-6 pt-5">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2 rounded-full border-[3px] border-[var(--ink)] bg-white py-1 pl-1 pr-4 text-lg font-extrabold" aria-label={`Learning as ${L.name}`}>
          <Avatar kind={L.avatar} size={40} /> {L.name}
        </div>
        <Link href="/choose" className="btn min-h-12 px-5 text-base">🔄 Switch child</Link>
      </div>
      <div className="flex items-center gap-3">
        <span className="rounded-full border-[3px] border-[var(--ink)] bg-[var(--sun)] px-4 py-2 text-lg font-extrabold" aria-label={`${L.stars} stars`}>⭐ {L.stars}</span>
        <button className="btn" aria-pressed={L.muted} onClick={() => L.setMuted(!L.muted)} aria-label={L.muted ? "Sound is off. Turn on" : "Sound is on. Turn off"}>{L.muted ? "🔇" : "🔊"}</button>
      </div>
    </header>
  );
}

export function SupportStrip() {
  const L = useLearn();
  const router = useRouter();
  const home = `/learn/${L.childId}`;
  return (
    <nav aria-label="Always here" className="fixed inset-x-0 bottom-0 z-20 border-t-[3px] border-[var(--ink)] bg-[#FFFBEF]/95 px-3 py-3">
      <div className="mx-auto flex max-w-3xl gap-2 sm:gap-3">
        <Link className="toy" style={{ "--c": "var(--lilac)" } as React.CSSProperties} href={home} onClick={() => L.say("Let's go home!", "talk")}><span className="em" aria-hidden>🏠</span>Home</Link>
        <button className="toy" style={{ "--c": "var(--rose)" } as React.CSSProperties} onClick={() => L.say("Help is coming! Take a big breath. You're doing great!", "talk")}><span className="em" aria-hidden>🙋</span>Help</button>
        <button className="toy" style={{ "--c": "var(--peach)" } as React.CSSProperties} onClick={() => { L.say("Okay! Let's stop and go home.", "talk"); router.push(home); }}><span className="em" aria-hidden>✋</span>Stop</button>
        <button className="toy" style={{ "--c": "var(--sky)" } as React.CSSProperties} onClick={() => L.say("Okay! A grown-up will help you with the toilet.", "talk")}><span className="em" aria-hidden>🚽</span>Toilet</button>
        <Link className="toy" style={{ "--c": "var(--mint)" } as React.CSSProperties} href={`${home}/break`} onClick={() => L.say("Time for a little break. Nice and calm.", "talk")}><span className="em" aria-hidden>🌿</span>Break</Link>
      </div>
    </nav>
  );
}
