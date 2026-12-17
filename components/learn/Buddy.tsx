"use client";
import { useEffect, useState } from "react";
import { Avatar } from "@/components/Avatar";
import { useLearn } from "./LearnProvider";

const SPARKS = ["⭐", "✨", "💖", "🎉", "⭐", "✨"];

/** The child's chosen animal: always on screen, reacts to what the child does. */
export function Buddy() {
  const L = useLearn();
  const { mood, text, n } = L.buddy;
  const [shown, setShown] = useState(true);
  useEffect(() => {
    setShown(true);
    if (mood === "idle") return;
    const t = setTimeout(() => setShown(false), 6500);
    return () => clearTimeout(t);
  }, [n, mood]);
  const [poke, setPoke] = useState(0);

  return (
    <div className="buddy pointer-events-none fixed bottom-[8.5rem] left-3 z-10 flex items-end gap-2 sm:left-6" data-mood={mood}>
      <button type="button" className="pointer-events-auto relative" aria-label={`${L.name}'s friend. Tap to say hi`}
        onClick={() => { setPoke((k) => k + 1); L.say("Hee hee! Hello!", "cheer"); }}>
        <span key={`${n}-${poke}`} className={`buddy-body buddy-${mood} block`}>
          <Avatar kind={L.avatar} size={124} live={mood === "idle" || mood === "talk"} />
        </span>
        {mood === "cheer" && (
          <span key={`s${n}-${poke}`} aria-hidden className="pointer-events-none absolute inset-0">
            {SPARKS.map((s, i) => <span key={i} className="spark" style={{ left: `${8 + i * 16}%`, animationDelay: `${i * 90}ms` }}>{s}</span>)}
          </span>
        )}
      </button>
      {shown && text && (
        <p key={n} role="status" aria-live="polite" className="buddy-bubble mb-10 max-w-[15rem] rounded-3xl border-[3px] border-[var(--ink)] bg-white px-4 py-2 text-lg font-extrabold leading-snug shadow-[0_5px_0_rgba(43,58,74,.18)]">
          {text}
        </p>
      )}
    </div>
  );
}
