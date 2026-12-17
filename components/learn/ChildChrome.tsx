"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { activityByKey } from "@/lib/activity-defs";
import { Avatar } from "@/components/Avatar";
import { useLearn } from "./LearnProvider";

/** Where the Back arrow goes from each screen. */
function backFor(path: string, id: string): string | null {
  const home = `/learn/${id}`;
  const rest = path.replace(home, "").split("/").filter(Boolean);
  if (!rest.length) return null;
  if (rest[0] === "a") { const g = activityByKey(rest[1])?.group; return g ? `${home}/s/${g}` : home; }
  if (rest[0] === "s") return rest[1] === "games" ? home : `${home}/academics`;
  return home; // academics, speech, break
}

export function ChildHeader() {
  const L = useLearn();
  const path = usePathname();
  const back = backFor(path, L.childId);
  return (
    <header className="mx-auto flex max-w-5xl items-center gap-2 px-4 pt-3 sm:gap-3 sm:px-6 sm:pt-5">
      {back && <Link href={back} className="roundbtn" aria-label="Back">←</Link>}
      <Link href="/choose" aria-label={`${L.name}. Tap to switch child`}
        className={`flex min-w-0 shrink items-center gap-2 rounded-full border-[3px] border-[var(--ink)] bg-white py-1 pl-1 pr-4 text-lg font-extrabold ${back ? "max-[420px]:pr-1" : ""}`}>
        <span className="shrink-0"><Avatar kind={L.avatar} size={38} /></span> <span className={back ? "truncate max-[420px]:hidden" : "truncate"}>{L.name}</span>
      </Link>
      <span className="flex-1 basis-0" />
      <span className="shrink-0 whitespace-nowrap rounded-full border-[3px] border-[var(--ink)] bg-[var(--sun)] px-3 py-2 text-lg font-extrabold" aria-label={`${L.stars} stars`}>⭐ {L.stars}</span>
      <button className="roundbtn" aria-pressed={L.muted} onClick={() => L.setMuted(!L.muted)} aria-label={L.muted ? "Sound is off. Turn on" : "Sound is on. Turn off"}>{L.muted ? "🔇" : "🔊"}</button>
    </header>
  );
}

export function SupportStrip() {
  const L = useLearn();
  const router = useRouter();
  const home = `/learn/${L.childId}`;
  return (
    <nav aria-label="Always here" className="pointer-events-auto border-t-[3px] border-[var(--ink)] bg-[#FFFBEF] px-3 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] sm:pt-3 sm:pb-[max(0.75rem,env(safe-area-inset-bottom))]">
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
