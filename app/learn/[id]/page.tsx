import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAccount } from "@/lib/auth";
import { finishedToday, getChild } from "@/lib/children";
import { emojiOf, hrefFor, titleOf } from "@/lib/activity-defs";

export const dynamic = "force-dynamic";

export default async function LearnHome({ params }: { params: Promise<{ id: string }> }) {
  const me = await requireAccount();
  const { id } = await params;
  const child = await getChild(me.id, id);
  if (!child) notFound();
  const done = await finishedToday(child.id);
  const left = child.plan.filter((k) => !done.includes(k));
  const [now, next] = left;
  const tiles = [
    { href: `/learn/${id}/academics`, title: "Academics", emoji: "📚", bg: "var(--sky)", blurb: "Math, Read, Write, Concepts" },
    { href: `/learn/${id}/s/games`, title: "Games", emoji: "🎮", bg: "var(--sun)", blurb: "Play and think" },
    { href: `/learn/${id}/speech`, title: "Speech", emoji: "💬", bg: "var(--mint)", blurb: "Say what you want" },
  ];
  return (
    <div className="flex flex-col gap-7">
      <h1 className="card mx-auto px-8 py-3 text-center text-4xl">Hi, {child.nickname}! What shall we do?</h1>

      <section className="card flex flex-wrap items-center justify-center gap-4 p-4" aria-label="Today's plan">
        {now ? (
          <>
            <span className="text-lg font-extrabold">Now</span>
            <Link href={hrefFor(id, now)} className="btn btn-primary text-xl">{emojiOf(now)} {titleOf(now)}</Link>
            {next && (<><span className="text-3xl" aria-hidden>→</span><span className="text-lg font-extrabold">Next</span>
              <span className="rounded-full border-[3px] border-[var(--ink)] bg-white px-5 py-2 text-xl font-extrabold">{emojiOf(next)} {titleOf(next)}</span></>)}
          </>
        ) : (
          <span className="text-xl font-extrabold">🎉 All done for today. Well done!</span>
        )}
      </section>

      <div className="grid gap-6 sm:grid-cols-3">
        {tiles.map((t) => (
          <Link key={t.title} href={t.href} className="card tile min-h-56" style={{ background: t.bg }}>
            <span className="text-7xl" aria-hidden>{t.emoji}</span>
            <span className="text-3xl font-extrabold">{t.title}</span>
            <span className="note">{t.blurb}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
