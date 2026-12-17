"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { q } from "@/lib/db";
import { checkOtp, createOtp, currentAccount, endSession, startSession, validEmail } from "@/lib/auth";
import { sendCodeEmail } from "@/lib/email";
import { AGES, COMM, MAX_CHILDREN, SENSE } from "@/lib/constants";
import { ALL_KEYS } from "@/lib/activity-defs";
import { AVATARS } from "@/components/Avatar";

export type FormState = { step?: "email" | "code"; email?: string; error?: string; notice?: string; switchTo?: "login" | "signup" };

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();

export async function requestCode(_p: FormState, fd: FormData): Promise<FormState> {
  const email = str(fd, "email").toLowerCase();
  if (!validEmail(email)) return { step: "email", email, error: "That email doesn't look quite right. Please check it and try again." };
  const mode = str(fd, "mode") === "signup" ? "signup" : "login";
  const exists = (await q("select 1 from ausym.accounts where email=$1", [email])).length > 0;
  if (mode === "login" && !exists)
    return { step: "email", email, switchTo: "signup", error: "We couldn't find an account with that email. Please create an account first." };
  if (mode === "signup" && exists)
    return { step: "email", email, switchTo: "login", error: "That email already has an account. Please sign in instead." };
  const resend = str(fd, "resend") === "1"; // asking again from the code screen: stay on that screen if it fails
  const failStep = resend ? "code" : "email";
  const code = await createOtp(email);
  if (!code) return { step: failStep, email, error: "We've already sent a few codes. Please wait a little and try again." };
  const sent = await sendCodeEmail(email, code);
  if (!sent.ok) return { step: failStep, email, error: "We couldn't send the email just now. Please try again in a moment." };
  return { step: "code", email, notice: resend ? "We've sent you a new code. Use the newest one." : "We've sent a 6-digit code to your email." };
}

export async function verifyCode(_p: FormState, fd: FormData): Promise<FormState> {
  const email = str(fd, "email").toLowerCase();
  const code = str(fd, "code").replace(/\D/g, "");
  if (!validEmail(email)) return { step: "email", error: "Please enter your email first." };
  if (code.length !== 6) return { step: "code", email, error: "Please enter the 6 digits from your email." };
  if (!(await checkOtp(email, code))) return { step: "code", email, error: "That code didn't work. Check it, or ask for a new one." };
  const mode = str(fd, "mode") === "signup" ? "signup" : "login";
  const exists = (await q("select 1 from ausym.accounts where email=$1", [email])).length > 0;
  if (mode === "login" && !exists)
    return { step: "email", email, switchTo: "signup", error: "We couldn't find an account with that email. Please create an account first." };
  await startSession(email);
  redirect("/");
}

export async function signOut() {
  await endSession();
  redirect("/signin");
}

export async function savePersona(_p: FormState, fd: FormData): Promise<FormState> {
  const me = await currentAccount();
  if (!me) redirect("/signin");
  const role = str(fd, "role");
  const name = str(fd, "name").slice(0, 60);
  if (!["parent", "teacher", "therapist"].includes(role)) return { error: "Please choose the one that fits you best." };
  if (!name) return { error: "What should we call you? A first name is fine." };
  await q("update ausym.accounts set role=$1, name=$2 where id=$3", [role, name, me.id]);
  redirect(str(fd, "next") === "settings" ? "/settings?tab=account" : "/children");
}

export async function saveChild(_p: FormState, fd: FormData): Promise<FormState> {
  const me = await currentAccount();
  if (!me) redirect("/signin");
  const id = str(fd, "id");
  const avatar = str(fd, "avatar");
  const nickname = str(fd, "nickname");
  const age = str(fd, "age");
  const level = Number(str(fd, "level") || 1);
  const comm = fd.getAll("comm").map(String).filter((c) => (COMM as readonly string[]).includes(c));
  const sense = fd.getAll("sense").map(String).filter((c) => (SENSE as readonly string[]).includes(c));

  if (!(AVATARS as readonly string[]).includes(avatar)) return { error: "Pick an animal friend first." };
  if (!nickname) return { error: "What should we call them? A nickname is fine." };
  if (nickname.length > 30) return { error: "Please use a shorter name (30 letters or fewer)." };
  if (!(AGES as readonly string[]).includes(age)) return { error: "Choose an age range, so we can start gently." };
  if (![1, 2, 3, 4].includes(level)) return { error: "Choose a starting level." };

  try {
    if (id) {
      const rows = await q(
        "update ausym.children set nickname=$1, age_range=$2, avatar=$3, level=$4, comm=$5, sense=$6 where id=$7 and account_id=$8 returning id",
        [nickname, age, avatar, level, comm, sense, id, me.id]
      );
      if (!rows.length) return { error: "We couldn't find that child." };
    } else {
      await q(
        "insert into ausym.children (account_id, nickname, age_range, avatar, level, comm, sense) values ($1,$2,$3,$4,$5,$6,$7)",
        [me.id, nickname, age, avatar, level, comm, sense]
      );
    }
  } catch (e) {
    if (String((e as Error).message).includes("child_limit"))
      return { error: `You've added ${MAX_CHILDREN} children, which is the most one account can hold.` };
    throw e;
  }
  revalidatePath("/", "layout");
  redirect(str(fd, "from") === "settings" ? "/settings?tab=children" : "/children");
}

export async function removeChild(fd: FormData) {
  const me = await currentAccount();
  if (!me) redirect("/signin");
  await q("delete from ausym.children where id=$1 and account_id=$2", [str(fd, "id"), me.id]);
  revalidatePath("/", "layout");
  redirect(str(fd, "from") === "settings" ? "/settings?tab=children" : "/children");
}

export async function deleteAccount() {
  const me = await currentAccount();
  if (!me) redirect("/signin");
  await q("delete from ausym.accounts where id=$1", [me.id]);
  await endSession();
  redirect("/signin");
}


// ---------- learning ----------
async function ownChild(childId: string) {
  const me = await currentAccount();
  if (!me) redirect("/signin");
  const rows = await q<{ id: string }>("select id from ausym.children where id=$1 and account_id=$2", [childId, me.id]);
  if (!rows.length) redirect("/choose");
  return me;
}

/** Marks sign-up as finished the first time a child is chosen, then opens the learning home. */
export async function startLearning(fd: FormData) {
  const childId = str(fd, "id");
  const me = await ownChild(childId);
  await q("update ausym.accounts set onboarded_at = coalesce(onboarded_at, now()) where id=$1", [me.id]);
  redirect(`/learn/${childId}`);
}

export async function recordEvent(childId: string, activity: string, outcome: string, level: number) {
  if (!ALL_KEYS.includes(activity) || !["started", "correct", "retry", "finished"].includes(outcome)) return;
  const me = await currentAccount();
  if (!me) return;
  await q(
    `insert into ausym.learning_events (child_id, activity, outcome, level)
     select c.id, $2, $3, $4 from ausym.children c where c.id=$1 and c.account_id=$5`,
    [childId, activity, outcome, Math.min(4, Math.max(1, Number(level) || 1)), me.id]
  );
}

const back = (fd: FormData) => str(fd, "back") || "/settings?tab=learning";

export async function addWord(fd: FormData) {
  const childId = str(fd, "id");
  await ownChild(childId);
  const label = str(fd, "label").slice(0, 40);
  if (label) await q("insert into ausym.custom_words (child_id, label, category) values ($1,$2,'My words')", [childId, label]);
  revalidatePath("/", "layout");
  redirect(back(fd));
}

export async function removeWord(fd: FormData) {
  const me = await currentAccount();
  if (!me) redirect("/signin");
  await q(
    `delete from ausym.custom_words w using ausym.children c
     where w.id=$1 and w.child_id=c.id and c.account_id=$2`,
    [str(fd, "wordId"), me.id]
  );
  revalidatePath("/", "layout");
  redirect(back(fd));
}

export async function setLevel(fd: FormData) {
  const childId = str(fd, "id");
  const me = await ownChild(childId);
  const level = Number(str(fd, "level"));
  if ([1, 2, 3, 4].includes(level)) await q("update ausym.children set level=$1 where id=$2 and account_id=$3", [level, childId, me.id]);
  revalidatePath("/", "layout");
  redirect(back(fd));
}

export async function savePlan(fd: FormData) {
  const childId = str(fd, "id");
  const me = await ownChild(childId);
  const plan = fd.getAll("plan").map(String).filter((k) => ALL_KEYS.includes(k)).slice(0, 3);
  if (plan.length) await q("update ausym.children set plan=$1 where id=$2 and account_id=$3", [plan, childId, me.id]);
  revalidatePath("/", "layout");
  redirect(back(fd));
}
