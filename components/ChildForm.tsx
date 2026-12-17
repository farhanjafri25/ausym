"use client";
import { useActionState, useState } from "react";
import { saveChild, type FormState } from "@/app/actions";
import { AGES, AGE_LABEL, COMM, LEVELS, SENSE } from "@/lib/constants";
import { AVATARS, AVATAR_NAMES, Avatar } from "./Avatar";
import type { Child } from "@/lib/children";

export function ChildForm({ child, from }: { child?: Child; from?: string }) {
  const [s, act, pending] = useActionState<FormState, FormData>(saveChild, {});
  const [avatar, setAvatar] = useState(child?.avatar ?? "");
  const [name, setName] = useState(child?.nickname ?? "");
  const [age, setAge] = useState(child?.age_range ?? "");
  const [level, setLevel] = useState(child?.level ?? 1);
  const [comm, setComm] = useState<string[]>(child?.comm ?? []);
  const [sense, setSense] = useState<string[]>(child?.sense ?? []);
  const toggle = (list: string[], set: (v: string[]) => void, v: string) => set(list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

  return (
    <form action={act} className="card flex flex-col gap-7 p-8">
      {child && <input type="hidden" name="id" value={child.id} />}
      <input type="hidden" name="from" value={from ?? ""} />

      <section className="flex flex-col items-center gap-3" aria-live="polite">
        {avatar ? <Avatar kind={avatar} size={140} live /> : <div className="h-[140px] w-[140px] rounded-full border-[3px] border-dashed border-[var(--ink)]" />}
        <p className="text-xl font-extrabold">{avatar ? `Hi${name ? `, ${name}` : ""}! I'm ${AVATAR_NAMES[avatar as keyof typeof AVATAR_NAMES]}.` : "Pick an animal friend"}</p>
      </section>

      <fieldset className="grid grid-cols-4 gap-3">
        <legend className="label mb-2">Animal friend</legend>
        {AVATARS.map((a) => (
          <label key={a} className="flex cursor-pointer flex-col items-center gap-1 rounded-3xl border-[3px] border-transparent p-2 has-[:checked]:border-[var(--ink)] has-[:checked]:bg-[var(--sky)] has-[:focus-visible]:outline-4 has-[:focus-visible]:outline-[var(--primary)]">
            <input type="radio" name="avatar" value={a} checked={avatar === a} onChange={() => setAvatar(a)} className="sr-only" />
            <Avatar kind={a} size={72} />
            <span className="text-sm font-bold">{AVATAR_NAMES[a]}</span>
          </label>
        ))}
      </fieldset>

      <div className="flex flex-col gap-2">
        <label className="label" htmlFor="nickname">Name or nickname</label>
        <input id="nickname" name="nickname" className="field" maxLength={30} value={name} onChange={(e) => setName(e.target.value)} />
        <p className="note">A nickname is fine. We don&apos;t need a full name or a photo.</p>
      </div>

      <fieldset className="flex flex-wrap gap-3">
        <legend className="label mb-2">Age range</legend>
        {AGES.map((a) => (
          <label key={a} className="chip has-[:checked]:bg-[var(--sky)] has-[:checked]:shadow-[inset_0_0_0_2px_var(--primary)] has-[:focus-visible]:outline-4 has-[:focus-visible]:outline-[var(--primary)]">
            <input type="radio" name="age" value={a} checked={age === a} onChange={() => setAge(a)} className="sr-only" />{AGE_LABEL[a]}
          </label>
        ))}
      </fieldset>

      <fieldset className="flex flex-col gap-3">
        <legend className="label mb-2">Starting level</legend>
        {LEVELS.map((l) => (
          <label key={l.n} className="opt flex items-center gap-4 rounded-2xl border-[3px] border-[var(--ink)] bg-white px-5 py-3 has-[:checked]:bg-[var(--sky)] has-[:focus-visible]:outline-4 has-[:focus-visible]:outline-[var(--primary)]">
            <input type="radio" name="level" value={l.n} checked={level === l.n} onChange={() => setLevel(l.n)} className="sr-only" />
            <span className="dot order-last ml-auto" aria-hidden />
            <span className="flex flex-col">
              <span className="font-extrabold">{l.n}. {l.name}</span>
              <span className="note">{l.desc}</span>
            </span>
          </label>
        ))}
        <p className="note">Levels never move up on their own. A grown-up decides when.</p>
      </fieldset>

      <fieldset className="flex flex-col gap-2">
        <legend className="label mb-2">How do they communicate? (optional)</legend>
        <div className="flex flex-wrap gap-3">
          {COMM.map((c) => (
            <label key={c} className="chip has-[:checked]:bg-[var(--sky)] has-[:focus-visible]:outline-4 has-[:focus-visible]:outline-[var(--primary)]">
              <input type="checkbox" name="comm" value={c} checked={comm.includes(c)} onChange={() => toggle(comm, setComm, c)} className="sr-only" />{c}
            </label>
          ))}
        </div>
        <p className="note">Every way of communicating is valid. This helps us set up the speech board together.</p>
      </fieldset>

      <fieldset className="flex flex-col gap-2">
        <legend className="label mb-2">Sensory comfort (optional)</legend>
        <div className="flex flex-wrap gap-3">
          {SENSE.map((c) => (
            <label key={c} className="chip has-[:checked]:bg-[var(--sky)] has-[:focus-visible]:outline-4 has-[:focus-visible]:outline-[var(--primary)]">
              <input type="checkbox" name="sense" value={c} checked={sense.includes(c)} onChange={() => toggle(sense, setSense, c)} className="sr-only" />{c}
            </label>
          ))}
        </div>
        <p className="note">These are switched on whenever this child plays. You can change them any time.</p>
      </fieldset>

      {s.error && <p className="soft-err self-center" role="alert">{s.error}</p>}
      <button className="btn btn-primary self-center" disabled={pending}>{pending ? "Saving…" : child ? "Save changes" : "Add child"}</button>
    </form>
  );
}
