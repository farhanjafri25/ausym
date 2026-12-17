"use client";
import { useActionState, useEffect, useRef, useState } from "react";
import { requestCode, verifyCode, type FormState } from "@/app/actions";

type Mode = "login" | "signup";
const COOLDOWN = 30; // seconds before a new code can be requested

/** The "enter your 6-digit code" step. It is remounted for every code sent, so old errors and the countdown reset. */
function CodeStep(p: {
  email: string; mode: Mode; notice?: string; sendError?: string;
  resend: (fd: FormData) => void; resending: boolean; onChangeEmail: (switchTo?: Mode) => void;
}) {
  const [b, check, checking] = useActionState<FormState, FormData>(verifyCode, {});
  const [cool, setCool] = useState(COOLDOWN);
  useEffect(() => {
    if (cool <= 0) return;
    const t = setTimeout(() => setCool((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cool]);
  const error = b.error || p.sendError;

  return (
    <>
      <form action={check} className="flex flex-col gap-4">
        <input type="hidden" name="email" value={p.email} />
        <input type="hidden" name="mode" value={p.mode} />
        <p className="soft-ok" role="status">{p.notice} <strong className="break-all">{p.email}</strong></p>
        <label className="label" htmlFor="code">6-digit code</label>
        <input id="code" name="code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} required autoFocus className="field text-center tracking-[.5em]" placeholder="••••••" />
        {error && <p className="soft-err" role="alert">{error}</p>}
        {b.step === "email" && (
          <button type="button" className="btn" onClick={() => p.onChangeEmail(b.switchTo as Mode | undefined)}>
            {b.switchTo === "signup" ? "Create an account" : "Use a different email"}
          </button>
        )}
        <button className="btn btn-primary" disabled={checking}>{checking ? "Checking…" : "Verify and continue"}</button>
      </form>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <form action={p.resend}>
          <input type="hidden" name="email" value={p.email} />
          <input type="hidden" name="mode" value={p.mode} />
          <input type="hidden" name="resend" value="1" />
          <button className="chip" disabled={cool > 0 || p.resending} aria-live="polite">
            {p.resending ? "Sending…" : cool > 0 ? `Send a new code in ${cool}s` : "✉️ Send a new code"}
          </button>
        </form>
        <button type="button" className="chip" onClick={() => p.onChangeEmail()}>← Use a different email</button>
      </div>
    </>
  );
}

export function SignInForm() {
  const [mode, setMode] = useState<Mode>("login");
  const [a, askCode, askPending] = useActionState<FormState, FormData>(requestCode, {});
  const [dismissed, setDismissed] = useState<FormState | null>(null); // the code screen we backed out of
  const ids = useRef(new WeakMap<object, number>());
  const counter = useRef(0);
  const idOf = (o: object) => { if (!ids.current.has(o)) ids.current.set(o, ++counter.current); return ids.current.get(o)!; };

  const onCode = a.step === "code" && a !== dismissed;
  const email = a.email || "";
  const signup = mode === "signup";
  const hint = a.switchTo as Mode | undefined;
  const error = a.step === "email" ? a.error : undefined;

  return (
    <div className="card flex flex-col gap-5 p-8">
      <h1 className="text-3xl">Welcome to Ausym</h1>

      {!onCode ? (
        <form action={askCode} className="flex flex-col gap-4">
          <label className="label" htmlFor="email">Your email</label>
          <input type="hidden" name="mode" value={mode} />
          <input id="email" name="email" type="email" autoComplete="email" inputMode="email" required defaultValue={email} className="field" placeholder="name@example.com" />
          {error && <p className="soft-err" role="alert">{error}</p>}
          {error && hint && hint !== mode && (
            <button type="button" className="btn" onClick={() => setMode(hint)}>
              {hint === "signup" ? "Create an account" : "Go to sign in"}
            </button>
          )}
          <button className="btn btn-primary" disabled={askPending}>{askPending ? "Sending…" : signup ? "Create account" : "Sign in"}</button>
          <p className="flex flex-wrap items-center justify-center gap-2 text-lg font-bold">
            {signup ? "Already have an account?" : "New to Ausym?"}
            <button type="button" className="chip" onClick={() => setMode(signup ? "login" : "signup")}>
              {signup ? "Sign in" : "Create an account"}
            </button>
          </p>
          <p className="note text-base">No password to remember. We email you a one-time code each time you sign in.</p>
        </form>
      ) : (
        <CodeStep key={idOf(a)} email={email} mode={mode} notice={a.notice} sendError={a.error}
          resend={askCode} resending={askPending}
          onChangeEmail={(to) => { if (to) setMode(to); setDismissed(a); }} />
      )}
      <p className="note border-t-[3px] border-[#E3E8EC] pt-3">Safe and ad-free. A child&apos;s details stay private to your account.</p>
    </div>
  );
}
