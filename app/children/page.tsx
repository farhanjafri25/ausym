import Link from "next/link";
import { Shell } from "@/components/Shell";
import { PipSays } from "@/components/Pip";
import { Avatar } from "@/components/Avatar";
import { requireAccount } from "@/lib/auth";
import { listChildren } from "@/lib/children";
import { removeChild } from "@/app/actions";
import { AGE_LABEL, LEVELS, MAX_CHILDREN } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function Children() {
  const me = await requireAccount();
  if (!me.role) return null;
  const kids = await listChildren(me.id);
  const noun = me.role === "teacher" ? "learners" : "children";
  const full = kids.length >= MAX_CHILDREN;
  return (
    <Shell steps={me.onboarded_at ? undefined : 3}>
      <PipSays>{kids.length ? "Lovely! Add anyone else who will be learning." : `Let's add the ${noun} who will be learning.`}</PipSays>
      <div className="flex flex-col gap-4">
        {kids.map((k) => (
          <div key={k.id} className="card flex items-center gap-4 p-4">
            <Avatar kind={k.avatar} size={80} />
            <div className="flex-1">
              <p className="text-2xl font-extrabold">{k.nickname}</p>
              <p className="note">Age {AGE_LABEL[k.age_range]} · Level {k.level}, {LEVELS[k.level - 1].name}</p>
            </div>
            <Link className="btn" href={`/children/${k.id}/edit`}>Edit</Link>
            <form action={removeChild}>
              <input type="hidden" name="id" value={k.id} />
              <button className="btn btn-danger" aria-label={`Remove ${k.nickname}`}>Remove</button>
            </form>
          </div>
        ))}
        {full ? (
          <p className="soft-ok">You&apos;ve added {MAX_CHILDREN} {noun}. That&apos;s the most one account can hold.</p>
        ) : (
          <Link href="/children/new" className="card flex min-h-24 items-center justify-center gap-3 border-dashed text-xl font-extrabold">
            <span className="text-3xl">＋</span> Add {kids.length ? "another" : "a"} {noun === "learners" ? "learner" : "child"} ({kids.length} of {MAX_CHILDREN})
          </Link>
        )}
      </div>
      {kids.length > 0 && <Link href="/choose" className="btn btn-primary self-center">I&apos;ve added everyone</Link>}
    </Shell>
  );
}
