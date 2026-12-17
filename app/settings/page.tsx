import Link from "next/link";
import { Shell } from "@/components/Shell";
import { Avatar } from "@/components/Avatar";
import { PersonaForm } from "@/components/PersonaForm";
import { requireAccount } from "@/lib/auth";
import { levelHint, listChildren, listWords, statsFor } from "@/lib/children";
import { PLAN_CHOICES, rules } from "@/lib/activity-defs";
import { addWord, deleteAccount, removeChild, removeWord, savePlan, setLevel, signOut, startLearning } from "@/app/actions";
import { AGE_LABEL, LEVELS, MAX_CHILDREN } from "@/lib/constants";

export const dynamic = "force-dynamic";
const TABS = [["children", "Children"], ["progress", "Progress"], ["learning", "Learning"], ["account", "My account"]] as const;

export default async function Settings({ searchParams }: { searchParams: Promise<{ tab?: string; child?: string }> }) {
  const me = await requireAccount();
  const sp = await searchParams;
  const wanted = sp.tab;
  const tab = TABS.some((t) => t[0] === wanted) ? wanted! : "children";
  const kids = await listChildren(me.id);
  const stats = new Map((await statsFor(me.id)).map((s) => [s.child_id, s]));
  const hints = new Map<string, boolean>();
  if (tab === "progress") for (const k of kids) hints.set(k.id, await levelHint(k.id, k.level));
  const lk = kids.find((k) => k.id === sp.child) ?? kids[0];
  const words = tab === "learning" && lk ? await listWords(lk.id) : [];
  const lBack = lk ? `/settings?tab=learning&child=${lk.id}` : "/settings?tab=learning";
  return (
    <Shell wide>
      <div className="flex items-center justify-between">
        <h1 className="card px-7 py-2 text-3xl">Grown-ups</h1>
        <Link href="/choose" className="btn">← Back to children</Link>
      </div>
      <nav className="flex flex-wrap gap-3" aria-label="Settings sections">
        {TABS.map(([k, label]) => (
          <Link key={k} href={`/settings?tab=${k}`} aria-current={tab === k ? "page" : undefined} className="chip" aria-pressed={tab === k}>{label}</Link>
        ))}
      </nav>

      {tab === "children" && (
        <div className="flex flex-col gap-4">
          {kids.map((k) => (
            <div key={k.id} className="card flex flex-wrap items-center gap-4 p-4">
              <Avatar kind={k.avatar} size={80} />
              <div className="flex-1">
                <p className="text-2xl font-extrabold">{k.nickname}</p>
                <p className="note">Age {AGE_LABEL[k.age_range]} · Level {k.level}, {LEVELS[k.level - 1].name}</p>
              </div>
              <form action={startLearning}><input type="hidden" name="id" value={k.id} /><button className="btn btn-primary">Start learning</button></form>
              <Link className="btn" href={`/settings?tab=progress`}>Progress</Link>
              <Link className="btn" href={`/children/${k.id}/edit?from=settings`}>Edit</Link>
              <details>
                <summary className="btn btn-danger list-none">Remove</summary>
                <form action={removeChild} className="soft-err mt-2 flex flex-col gap-2">
                  <input type="hidden" name="id" value={k.id} /><input type="hidden" name="from" value="settings" />
                  <span>Remove {k.nickname} and all their progress? This can&apos;t be undone.</span>
                  <button className="btn btn-danger">Yes, remove</button>
                </form>
              </details>
            </div>
          ))}
          {kids.length < MAX_CHILDREN ? (
            <Link href="/children/new?from=settings" className="card flex min-h-20 items-center justify-center text-xl font-extrabold">＋ Add a child ({kids.length} of {MAX_CHILDREN})</Link>
          ) : <p className="soft-ok">You&apos;ve added {MAX_CHILDREN} children, the most one account can hold.</p>}
        </div>
      )}

      {tab === "progress" && (
        <div className="grid gap-5 sm:grid-cols-2">
          {kids.map((k) => {
            const s = stats.get(k.id);
            return (
              <div key={k.id} className="card flex flex-col gap-3 p-6">
                <div className="flex items-center gap-3"><Avatar kind={k.avatar} size={64} /><p className="text-2xl font-extrabold">{k.nickname}</p></div>
                <dl className="grid grid-cols-3 gap-3 text-center">
                  {([["Stars", s?.stars ?? 0, "var(--sun)"], ["Finished", s?.finished ?? 0, "var(--mint)"], ["Tried again", s?.retries ?? 0, "var(--sky)"]] as const).map(([l, n, bg]) => (
                    <div key={l} className="rounded-2xl border-[3px] border-[var(--ink)] p-3" style={{ background: bg }}>
                      <dd className="text-3xl font-extrabold">{n}</dd><dt className="text-sm font-bold">{l}</dt>
                    </div>
                  ))}
                </dl>
                <p className="note">We celebrate effort. &quot;Tried again&quot; is never counted against a child.</p>
                {hints.get(k.id) && <p className="soft-ok">{k.nickname} has done well at {LEVELS[k.level - 1].name} lately. When you feel ready, you could try {LEVELS[k.level].name}. It&apos;s only a suggestion. Levels never change on their own.</p>}
              </div>
            );
          })}
          {!kids.length && <p className="note">Add a child to see progress here.</p>}
        </div>
      )}

      {tab === "learning" && (
        <div className="flex flex-col gap-6">
          {!lk ? <p className="note">Add a child first.</p> : (<>
            <div className="flex flex-wrap gap-3" role="group" aria-label="Choose a child">
              {kids.map((k) => (
                <Link key={k.id} href={`/settings?tab=learning&child=${k.id}`} className="chip flex items-center gap-2" aria-pressed={k.id === lk.id} style={{ background: k.id === lk.id ? "var(--sky)" : "#fff" }}>
                  <Avatar kind={k.avatar} size={30} /> {k.nickname}
                </Link>
              ))}
            </div>

            <form action={setLevel} className="card flex flex-col gap-4 p-6">
              <input type="hidden" name="id" value={lk.id} /><input type="hidden" name="back" value={lBack} />
              <h2 className="text-2xl">Level for {lk.nickname}</h2>
              <p className="note">The level changes how every activity feels. A grown-up decides when to change it. It never moves up on its own.</p>
              <div className="grid gap-3 lg:grid-cols-2">
                {LEVELS.map((l) => {
                  const r = rules(l.n);
                  return (
                    <label key={l.n} className="opt flex items-center gap-4 rounded-2xl border-[3px] border-[var(--ink)] bg-white px-5 py-3 has-[:checked]:bg-[var(--sky)] has-[:focus-visible]:outline-4 has-[:focus-visible]:outline-[var(--primary)]">
                      <input type="radio" name="level" value={l.n} defaultChecked={lk.level === l.n} className="sr-only" />
                      <span className="dot order-last ml-auto" aria-hidden />
                      <span className="flex flex-col gap-1">
                      <span className="font-extrabold">{l.n}. {l.name}</span>
                      <span className="note">{l.desc}</span>
                      <span className="note">{r.choices} answers to pick from · {r.rounds} questions · numbers up to {r.maxNum} · {r.glowAfter ? `gentle hint after ${r.glowAfter} ${r.glowAfter === 1 ? "try" : "tries"}` : "no hints"} · {r.autoSpeak ? "questions read aloud" : "tap to hear"}</span>
                      </span>
                    </label>
                  );
                })}
              </div>
              <button className="btn btn-primary self-start">Save level</button>
            </form>

            <form action={savePlan} className="card flex flex-col gap-4 p-6">
              <input type="hidden" name="id" value={lk.id} /><input type="hidden" name="back" value={lBack} />
              <h2 className="text-2xl">Today&apos;s plan (Now and Next)</h2>
              <p className="note">Pick up to 3 activities. {lk.nickname} sees them one at a time as &quot;Now&quot; and &quot;Next&quot;, which makes the day predictable.</p>
              <div className="flex flex-wrap gap-3">
                {PLAN_CHOICES.map((p) => (
                  <label key={p.key} className="chip has-[:checked]:bg-[var(--sky)] has-[:focus-visible]:outline-4 has-[:focus-visible]:outline-[var(--primary)]">
                    <input type="checkbox" name="plan" value={p.key} defaultChecked={lk.plan.includes(p.key)} className="sr-only" />{p.emoji} {p.title}
                  </label>
                ))}
              </div>
              <button className="btn btn-primary self-start">Save plan</button>
            </form>

            <div className="card flex flex-col gap-4 p-6">
              <h2 className="text-2xl">My words for {lk.nickname}</h2>
              <p className="note">Add family names, favourite foods or anything personal. They appear on the Speech board under &quot;My words&quot;.</p>
              <form action={addWord} className="flex gap-3">
                <input type="hidden" name="id" value={lk.id} /><input type="hidden" name="back" value={lBack} />
                <input name="label" className="field" maxLength={40} placeholder="For example: Grandma, Tiger, Swing" aria-label="New word" required />
                <button className="btn btn-primary">Add</button>
              </form>
              <ul className="flex flex-wrap gap-3">
                {words.map((w) => (
                  <li key={w.id}>
                    <form action={removeWord} className="flex items-center gap-2 rounded-full border-[3px] border-[var(--ink)] bg-[var(--peach)] py-1 pl-4 pr-1 font-bold">
                      <input type="hidden" name="wordId" value={w.id} /><input type="hidden" name="back" value={lBack} />
                      {w.label}
                      <button className="btn min-h-10 px-3 text-base" aria-label={`Remove ${w.label}`}>✕</button>
                    </form>
                  </li>
                ))}
                {!words.length && <li className="note">No words yet.</li>}
              </ul>
            </div>
          </>)}
        </div>
      )}

      {tab === "account" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="card flex flex-col gap-3 p-8">
            <h2 className="text-2xl">Your details</h2>
            <p className="note">Signed in as <strong>{me.email}</strong></p>
            <PersonaForm role={me.role} name={me.name} next="settings" />
          </div>
          <div className="card flex flex-col gap-4 p-8">
            <h2 className="text-2xl">Privacy and sign out</h2>
            <p className="note">We store a nickname, age range and avatar for each child. No photos and no full names are needed.</p>
            <form action={signOut}><button className="btn">Sign out</button></form>
            <details>
              <summary className="btn btn-danger list-none">Delete my account</summary>
              <form action={deleteAccount} className="soft-err mt-2 flex flex-col gap-2">
                <span>This removes your account, every child and all progress. This can&apos;t be undone.</span>
                <button className="btn btn-danger">Yes, delete everything</button>
              </form>
            </details>
          </div>
        </div>
      )}
    </Shell>
  );
}
