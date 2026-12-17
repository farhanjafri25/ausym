import { redirect } from "next/navigation";
import { Shell } from "@/components/Shell";
import { Avatar } from "@/components/Avatar";
import { HoldButton } from "@/components/HoldButton";
import { requireAccount } from "@/lib/auth";
import { listChildren } from "@/lib/children";
import { LEVELS } from "@/lib/constants";
import { startLearning } from "@/app/actions";

export const dynamic = "force-dynamic";
const BG = ["var(--mint)", "var(--sky)", "var(--rose)", "var(--sun)"];

export default async function Choose() {
  const me = await requireAccount();
  const kids = await listChildren(me.id);
  if (!kids.length) redirect("/children");
  return (
    <Shell wide>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="card px-7 py-2 text-4xl">Who&apos;s learning today?</h1>
        <HoldButton href="/settings">Grown-ups</HoldButton>
      </div>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {kids.map((k, i) => (
          <form key={k.id} action={startLearning}>
            <input type="hidden" name="id" value={k.id} />
            <button className="card flex w-full cursor-pointer flex-col items-center gap-3 p-6 transition-transform hover:-translate-y-1" style={{ background: BG[i % 4] }}>
              <Avatar kind={k.avatar} size={150} live />
              <span className="text-3xl font-extrabold">{k.nickname}</span>
              <span className="note">Level {k.level}, {LEVELS[k.level - 1].name}</span>
            </button>
          </form>
        ))}
      </div>
    </Shell>
  );
}
