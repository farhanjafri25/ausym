import Link from "next/link";

export default async function Break({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <div className="card mx-auto flex max-w-xl flex-col items-center gap-6 p-12 text-center" style={{ background: "#EAF4FB" }}>
      <div className="breathe h-40 w-40 rounded-full border-[3px] border-[var(--ink)] bg-[var(--sky)]" style={{ animationDuration: "8s" }} aria-hidden />
      <h1 className="text-4xl">Break time</h1>
      <p className="note text-xl">Take as long as you need. Breathe in slowly, then out slowly.</p>
      <Link href={`/learn/${id}`} className="btn btn-primary">I&apos;m ready</Link>
    </div>
  );
}
