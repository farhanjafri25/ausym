import { notFound } from "next/navigation";
import { requireAccount } from "@/lib/auth";
import { getChild } from "@/lib/children";
import { activityByKey } from "@/lib/activity-defs";
import { ChoiceActivity } from "@/components/learn/ChoiceActivity";
import { MatchGame } from "@/components/learn/MatchGame";
import { MemoryGame } from "@/components/learn/MemoryGame";
import { PuzzleGame } from "@/components/learn/PuzzleGame";
import { TraceActivity } from "@/components/learn/TraceActivity";

export const dynamic = "force-dynamic";

export default async function ActivityPage({ params }: { params: Promise<{ id: string; activity: string }> }) {
  const me = await requireAccount();
  const { id, activity } = await params;
  const a = activityByKey(activity);
  if (!a || !(await getChild(me.id, id))) notFound();
  const back = `/learn/${id}/s/${a.group}`;
  switch (a.kind) {
    case "choice": return <ChoiceActivity activity={a.key} title={a.title} back={back} />;
    case "match": return <MatchGame back={back} />;
    case "memory": return <MemoryGame back={back} />;
    case "puzzle": return <PuzzleGame back={back} />;
    case "trace": return <TraceActivity back={back} />;
  }
}
