import { createHash, randomBytes, randomInt, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { q } from "./db";

const COOKIE = "ausym_session";
const SESSION_DAYS = 30;
const hash = (s: string) => createHash("sha256").update(s + (process.env.AUTH_SECRET ?? "")).digest("hex");

export type Account = { id: string; email: string; role: "parent" | "teacher" | "therapist" | null; name: string | null; onboarded_at: string | null };

export const validEmail = (e: string) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e);

/** Creates a 6-digit code. Returns null if the email asked for too many codes recently. */
export async function createOtp(email: string) {
  const [{ n }] = await q<{ n: string }>(
    "select count(*) n from ausym.otp_codes where email=$1 and created_at > now() - interval '1 hour'",
    [email]
  );
  if (Number(n) >= 5) return null;
  const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
  await q("insert into ausym.otp_codes (email, code_hash, expires_at) values ($1,$2, now() + interval '10 minutes')", [
    email,
    hash(email + code),
  ]);
  return code;
}

/** Checks a code. Max 5 tries per code; a used code can't be used again. */
export async function checkOtp(email: string, code: string) {
  const rows = await q<{ id: string; code_hash: string; attempts: number }>(
    `select id, code_hash, attempts from ausym.otp_codes
     where email=$1 and consumed_at is null and expires_at > now()
     order by created_at desc limit 1`,
    [email]
  );
  const row = rows[0];
  if (!row || row.attempts >= 5) return false;
  await q("update ausym.otp_codes set attempts = attempts + 1 where id=$1", [row.id]);
  const a = Buffer.from(row.code_hash);
  const b = Buffer.from(hash(email + code));
  if (a.length !== b.length || !timingSafeEqual(a, b)) return false;
  await q("update ausym.otp_codes set consumed_at = now() where id=$1", [row.id]);
  return true;
}

export async function startSession(email: string) {
  const [acct] = await q<{ id: string }>(
    "insert into ausym.accounts (email) values ($1) on conflict (email) do update set email = excluded.email returning id",
    [email]
  );
  const token = randomBytes(32).toString("hex");
  await q("insert into ausym.sessions (account_id, token_hash, expires_at) values ($1,$2, now() + ($3 || ' days')::interval)", [
    acct.id,
    hash(token),
    String(SESSION_DAYS),
  ]);
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_DAYS * 86400,
  });
}

export async function endSession() {
  const jar = await cookies();
  const t = jar.get(COOKIE)?.value;
  if (t) await q("delete from ausym.sessions where token_hash=$1", [hash(t)]);
  jar.delete(COOKIE);
}

export async function currentAccount(): Promise<Account | null> {
  const t = (await cookies()).get(COOKIE)?.value;
  if (!t) return null;
  const rows = await q<Account>(
    `select a.id, a.email, a.role, a.name, a.onboarded_at from ausym.sessions s
     join ausym.accounts a on a.id = s.account_id
     where s.token_hash=$1 and s.expires_at > now()`,
    [hash(t)]
  );
  return rows[0] ?? null;
}

import { redirect } from "next/navigation";
export async function requireAccount() {
  const me = await currentAccount();
  if (!me) redirect("/signin");
  return me;
}
