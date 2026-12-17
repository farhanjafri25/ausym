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
    <div className="buddy pointer-events-auto relative flex items-center gap-2 border-t-[3px] border-[var(--ink)] bg-[#FFFBEF] px-3 py-1 sm:pointer-events-none sm:absolute sm:bottom-full sm:left-6 sm:mb-4 sm:items-end sm:border-0 sm:bg-transparent sm:p-0" data-mood={mood}>
      <button type="button" className="pointer-events-auto relative shrink-0" aria-label={`${L.name}'s friend. Tap to say hi`}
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
        <p key={n} role="status" aria-live="polite" className="buddy-bubble flex-1 text-base font-extrabold leading-snug sm:mb-10 sm:max-w-[15rem] sm:flex-none sm:rounded-3xl sm:border-[3px] sm:border-[var(--ink)] sm:bg-white sm:px-4 sm:py-2 sm:text-lg sm:shadow-[0_5px_0_rgba(43,58,74,.18)]">
          {text}
        </p>
      )}
    </div>
  );
}
