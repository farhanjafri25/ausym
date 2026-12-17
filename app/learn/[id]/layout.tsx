import { notFound } from "next/navigation";
import { Scene } from "@/components/Shell";
import { requireAccount } from "@/lib/auth";
import { getChild, totalStars } from "@/lib/children";
import { LearnProvider } from "@/components/learn/LearnProvider";
import { ChildHeader, SupportStrip } from "@/components/learn/ChildChrome";
import { Buddy } from "@/components/learn/Buddy";

export const dynamic = "force-dynamic";

export default async function LearnLayout({ children, params }: { children: React.ReactNode; params: Promise<{ id: string }> }) {
  const me = await requireAccount();
  const child = await getChild(me.id, (await params).id);
  if (!child) notFound();
  const stars = await totalStars(child.id);
  const calm = child.sense.includes("Less movement");
  const plain = child.sense.includes("Plain background");
  return (
    <LearnProvider childId={child.id} name={child.nickname} avatar={child.avatar} level={child.level} comm={child.comm} initialStars={stars} quiet={child.sense.includes("Quiet sound")}>
      <div data-calm={calm ? "1" : "0"} className="min-h-screen pb-64">
        {!plain && <Scene />}
        <ChildHeader />
        <main className="mx-auto w-full max-w-5xl px-6 py-6">{children}</main>
        <Buddy />
        <SupportStrip />
      </div>
    </LearnProvider>
  );
}
