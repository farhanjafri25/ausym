import Link from "next/link";
import { GROUPS } from "@/lib/activity-defs";

export default async function Academics({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <div className="flex flex-col gap-6">
      <h1 className="card self-start px-7 py-2 text-4xl">Academics</h1>
      <div className="grid gap-6 sm:grid-cols-2">
        {GROUPS.filter((g) => g.key !== "games").map((g) => (
          <Link key={g.key} href={`/learn/${id}/s/${g.key}`} className="card tile" style={{ background: g.bg }}>
            <span className="text-6xl" aria-hidden>{g.emoji}</span>
            <span className="text-3xl font-extrabold">{g.title}</span>
            <span className="note">{g.blurb}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
