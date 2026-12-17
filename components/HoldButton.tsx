"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

const HOLD_MS = 10_000;

/** A grown-ups-only button: it opens `href` after being held down for 10 seconds.
 *  Works with a finger, a mouse, or the keyboard (hold Space or Enter). */
export function HoldButton({ href, children }: { href: string; children: React.ReactNode }) {
  const router = useRouter();
  const [p, setP] = useState(0); // 0..1
  const start = useRef<number | null>(null);
  const raf = useRef<number>(0);
  const done = useRef(false);

  const stop = () => {
    cancelAnimationFrame(raf.current);
    start.current = null;
    setP(0);
  };
  const tick = () => {
    if (start.current === null) return;
    const v = Math.min(1, (performance.now() - start.current) / HOLD_MS);
    setP(v);
    if (v >= 1) {
      if (!done.current) { done.current = true; router.push(href); }
      return;
    }
    raf.current = requestAnimationFrame(tick);
  };
  const begin = () => {
    if (start.current !== null || done.current) return;
    start.current = performance.now();
    raf.current = requestAnimationFrame(tick);
  };
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const secs = Math.max(0, Math.ceil((1 - p) * (HOLD_MS / 1000)));
  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        className="btn relative overflow-hidden select-none"
        style={{ touchAction: "none", WebkitTouchCallout: "none", userSelect: "none" }}
        onPointerDown={(e) => { (e.target as Element).setPointerCapture?.(e.pointerId); begin(); }}
        onPointerUp={stop}
        onPointerCancel={stop}
        onPointerLeave={stop}
        onContextMenu={(e) => e.preventDefault()}
        onKeyDown={(e) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); begin(); } }}
        onKeyUp={(e) => { if (e.key === " " || e.key === "Enter") stop(); }}
        onBlur={stop}
        aria-label="Grown-ups. Press and hold for 10 seconds to open."
      >
        <span aria-hidden className="absolute inset-y-0 left-0 bg-[var(--mint)]" style={{ width: `${p * 100}%`, opacity: 0.85 }} />
        <span className="relative">🔒 {p > 0 ? `Keep holding… ${secs}` : children}</span>
      </button>
      <span className="note">Grown-ups: press and hold for 10 seconds</span>
    </div>
  );
}
