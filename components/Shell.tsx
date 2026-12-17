import Link from "next/link";

const STEPS = ["Sign in", "About you", "Your children", "Choose a child"];

export function Steps({ current }: { current: 1 | 2 | 3 | 4 }) {
  return (
    <ol className="flex flex-wrap gap-2 justify-center" aria-label="Setup steps">
      {STEPS.map((s, i) => (
        <li key={s} aria-current={i + 1 === current ? "step" : undefined}
          className="rounded-full border-[3px] border-[var(--ink)] px-4 py-1 font-extrabold text-sm"
          style={{ background: i + 1 === current ? "var(--sky)" : i + 1 < current ? "var(--mint)" : "#fff" }}>
          {i + 1 < current ? "✓" : i + 1} {s}
        </li>
      ))}
    </ol>
  );
}

export function Scene() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="breathe absolute right-[6%] top-[6%] h-24 w-24 rounded-full" style={{ background: "#FFE08A", boxShadow: "0 0 0 14px rgba(255,224,138,.35)" }} />
      <div className="drift absolute left-[8%] top-[10%] h-14 w-40 rounded-full bg-white/90" />
      <div className="drift absolute left-[48%] top-[4%] h-12 w-32 rounded-full bg-white/80" style={{ animationDelay: "-14s" }} />
      <div className="absolute -bottom-24 -left-16 h-64 w-[60%] rounded-[50%] bg-[#C5EBCF]" />
      <div className="absolute -bottom-32 -right-16 h-72 w-[65%] rounded-[50%] bg-[#A9DDB8]" />
    </div>
  );
}

export function Shell({ children, steps, wide = false }: { children: React.ReactNode; steps?: 1 | 2 | 3 | 4; wide?: boolean }) {
  return (
    <div className="min-h-screen">
      <Scene />
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 pt-5">
        <Link href="/" className="text-3xl font-extrabold text-[var(--primary)]">Ausym</Link>
        {steps ? <Steps current={steps} /> : <span />}
        <span className="w-20" />
      </header>
      <main className={`mx-auto flex w-full flex-col gap-6 px-6 py-8 ${wide ? "max-w-6xl" : "max-w-xl"}`}>{children}</main>
    </div>
  );
}
