import Link from "next/link";
import { notFound } from "next/navigation";
import { ACTIVITIES, GROUPS } from "@/lib/activity-defs";

export default async function Subject({ params }: { params: Promise<{ id: string; group: string }> }) {
  const { id, group } = await params;
  const g = GROUPS.find((x) => x.key === group);
  if (!g) notFound();
  const list = ACTIVITIES.filter((a) => a.group === g.key);
  return (
    <div className="flex flex-col gap-6">
      <h1 className="title">{g.emoji} {g.title}</h1>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((a) => (
          <Link key={a.key} href={`/learn/${id}/a/${a.key}`} className="card tile" style={{ background: g.bg }}>
            <span className="text-6xl" aria-hidden>{a.emoji}</span>
            <span className="text-2xl font-extrabold">{a.title}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
