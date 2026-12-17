import Link from "next/link";

const STEPS = ["Sign in", "About you", "Your children", "Choose a child"];

export function Steps({ current }: { current: 1 | 2 | 3 | 4 }) {
  return (
    <ol className="flex items-center gap-2" aria-label={`Step ${current} of ${STEPS.length}: ${STEPS[current - 1]}`}>
      {STEPS.map((s, i) => (
        <li key={s} aria-current={i + 1 === current ? "step" : undefined} title={s}
          className="h-3 rounded-full border-2 border-[var(--ink)] transition-all"
          style={{ width: i + 1 === current ? 28 : 12, background: i + 1 <= current ? "var(--primary)" : "#fff" }} />
      ))}
    </ol>
  );
}

export function Scene() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="breathe absolute -right-4 top-[7.5rem] h-16 w-16 rounded-full sm:right-[3%] sm:top-[9.5rem] sm:h-24 sm:w-24" style={{ background: "#FFE08A", boxShadow: "0 0 0 14px rgba(255,224,138,.35)" }} />
      <div className="drift absolute left-[8%] top-[10%] hidden h-14 w-40 rounded-full bg-white/90 sm:block" />
      <div className="drift absolute left-[48%] top-[4%] hidden h-12 w-32 rounded-full bg-white/80 sm:block" style={{ animationDelay: "-14s" }} />
      <div className="absolute -bottom-24 -left-16 h-64 w-[60%] rounded-[50%] bg-[#C5EBCF]" />
      <div className="absolute -bottom-32 -right-16 h-72 w-[65%] rounded-[50%] bg-[#A9DDB8]" />
    </div>
  );
}

export function Shell({ children, steps, wide = false }: { children: React.ReactNode; steps?: 1 | 2 | 3 | 4; wide?: boolean }) {
  return (
    <div className="min-h-screen">
      <Scene />
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 pt-3 sm:px-6 sm:pt-5">
        <Link href="/" className="inline-flex min-h-11 items-center text-3xl font-extrabold text-[var(--primary)]">Ausym</Link>
        {steps ? <Steps current={steps} /> : null}
      </header>
      <main className={`mx-auto flex w-full flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8 ${wide ? "max-w-6xl" : "max-w-xl"}`}>{children}</main>
    </div>
  );
}
