"use client";
import Link from "next/link";
import { Avatar } from "@/components/Avatar";
import { useLearn } from "./LearnProvider";
import type { Item } from "@/lib/rounds";

export function Dots({ total, at }: { total: number; at: number }) {
  return (
    <div className="flex justify-center gap-2" aria-label={`Question ${Math.min(at + 1, total)} of ${total}`}>
      {Array.from({ length: total }).map((_, i) => (
        <span key={i} className="h-4 w-4 rounded-full border-[3px] border-[var(--ink)]" style={{ background: i < at ? "var(--mint)" : i === at ? "var(--sun)" : "#fff" }} />
      ))}
    </div>
  );
}

export function DoneCard({ title, onAgain, back }: { title: string; onAgain: () => void; back: string }) {
  const L = useLearn();
  return (
    <div className="card mx-auto flex max-w-xl flex-col items-center gap-4 p-10 text-center">
      <div className="buddy-cheer"><Avatar kind={L.avatar} size={140} /></div>
      <h2 className="text-4xl">You finished, {L.name}!</h2>
      <p className="note text-lg">{title} is done. Every try helps you learn.</p>
      <div className="flex flex-wrap justify-center gap-3">
        <button className="btn btn-primary" onClick={onAgain}>Play again</button>
        <Link className="btn" href={back}>All done</Link>
      </div>
    </div>
  );
}

export function ShapeSvg({ shape, size = 84 }: { shape: string; size?: number }) {
  const f = { fill: "#7FB6F0", stroke: "#2B3A4A", strokeWidth: 5, strokeLinejoin: "round" as const };
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden>
      {shape === "circle" && <circle cx="50" cy="50" r="40" {...f} />}
      {shape === "square" && <rect x="14" y="14" width="72" height="72" rx="4" {...f} />}
      {shape === "rectangle" && <rect x="6" y="28" width="88" height="44" rx="4" {...f} />}
      {shape === "triangle" && <polygon points="50,10 92,86 8,86" {...f} />}
      {shape === "diamond" && <polygon points="50,6 92,50 50,94 8,50" {...f} />}
      {shape === "star" && <polygon points="50,6 62,38 96,38 68,58 79,92 50,71 21,92 32,58 4,38 38,38" {...f} />}
      {shape === "heart" && <path d="M50 88C16 62 8 42 8 30a20 20 0 0 1 42-6 20 20 0 0 1 42 6c0 12-8 32-42 58z" {...f} />}
    </svg>
  );
}

export function ItemView({ item, size = 84 }: { item: Item; size?: number }) {
  if (item.kind === "emoji") return <span aria-hidden style={{ fontSize: size * (item.scale ?? 1), lineHeight: 1 }}>{item.value}</span>;
  if (item.kind === "text") return <span className="font-extrabold" style={{ fontSize: size * 0.85, lineHeight: 1 }}>{item.value}</span>;
  if (item.kind === "color") return <span className="block rounded-full border-[3px] border-[var(--ink)]" style={{ width: size, height: size, background: item.value }} />;
  if (item.kind === "shape") return <ShapeSvg shape={item.value} size={size} />;
  return (
    <span className="flex flex-wrap items-center justify-center gap-1" style={{ maxWidth: size * 2.4 }}>
      {Array.from({ length: item.n ?? 0 }).map((_, i) => <span key={i} aria-hidden style={{ fontSize: size * 0.42 }}>{item.value}</span>)}
    </span>
  );
}

export const labelOf = (i: Item) => (i.kind === "group" ? `${i.n}` : i.kind === "color" || i.kind === "shape" ? i.id : i.value);
export const PRAISE = ["You did it!", "Well done!", "Great job!", "Lovely!", "That's right!"];
