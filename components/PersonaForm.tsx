"use client";
import { useActionState } from "react";
import { savePersona, type FormState } from "@/app/actions";
import { PERSONAS } from "@/lib/constants";

const ICON: Record<string, string> = { parent: "👨‍👩‍👧", teacher: "🧑‍🏫", therapist: "🩺" };

export function PersonaForm({ role, name, next }: { role: string | null; name: string | null; next?: string }) {
  const [s, act, pending] = useActionState<FormState, FormData>(savePersona, {});
  return (
    <form action={act} className="flex flex-col gap-5">
      <input type="hidden" name="next" value={next ?? ""} />
      <fieldset className="flex flex-col gap-3">
        <legend className="label mb-2">I am a… <span className="note font-normal">(tap the one that fits you)</span></legend>
        {PERSONAS.map((p) => (
          <label key={p.key} className="card opt flex items-center gap-4 p-5 has-[:checked]:bg-[var(--c)] has-[:focus-visible]:outline-4 has-[:focus-visible]:outline-[var(--primary)]" style={{ "--c": p.bg } as React.CSSProperties}>
            <input type="radio" name="role" value={p.key} defaultChecked={role === p.key} className="sr-only" required />
            <span className="dot order-last ml-auto" aria-hidden />
            <span className="flex h-16 w-16 flex-none items-center justify-center rounded-2xl border-[3px] border-[var(--ink)] text-4xl" style={{ background: p.bg }} aria-hidden>{ICON[p.key]}</span>
            <span className="flex flex-col">
              <span className="text-2xl font-extrabold">{p.label}</span>
              <span className="text-base">{p.desc}</span>
            </span>
          </label>
        ))}
      </fieldset>
      <div className="flex flex-col gap-2">
        <label className="label" htmlFor="name">What should we call you?</label>
        <input id="name" name="name" className="field" defaultValue={name ?? ""} maxLength={60} autoComplete="given-name" />
      </div>
      {s.error && <p className="soft-err" role="alert">{s.error}</p>}
      <button className="btn btn-primary self-center" disabled={pending}>{pending ? "Saving…" : "Continue"}</button>
    </form>
  );
}
