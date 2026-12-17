"use client";
import { useActionState, useState } from "react";
import { requestCode, verifyCode, type FormState } from "@/app/actions";

export function SignInForm() {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [a, askCode, askPending] = useActionState<FormState, FormData>(requestCode, {});
  const [b, check, checkPending] = useActionState<FormState, FormData>(verifyCode, {});
  const email = b.email || a.email || "";
  const onCode = a.step === "code" && b.step !== "email";
  const error = onCode ? b.error : a.error || b.error;
  const signup = mode === "signup";
  const hint = (onCode ? b.switchTo : a.switchTo || b.switchTo) as "login" | "signup" | undefined;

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
        <form action={check} className="flex flex-col gap-4">
          <input type="hidden" name="email" value={email} />
          <input type="hidden" name="mode" value={mode} />
          <p className="soft-ok" role="status">{a.notice} <strong>{email}</strong></p>
          <label className="label" htmlFor="code">6-digit code</label>
          <input id="code" name="code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} required autoFocus className="field text-center tracking-[.5em]" placeholder="••••••" />
          {error && <p className="soft-err" role="alert">{error}</p>}
          <button className="btn btn-primary" disabled={checkPending}>{checkPending ? "Checking…" : "Verify and continue"}</button>
        </form>
      )}
      <p className="note border-t-[3px] border-[#E3E8EC] pt-3">Safe and ad-free. A child&apos;s details stay private to your account.</p>
    </div>
  );
}
