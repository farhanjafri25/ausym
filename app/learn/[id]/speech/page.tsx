import { notFound } from "next/navigation";
import { requireAccount } from "@/lib/auth";
import { getChild, listWords } from "@/lib/children";
import { SpeechBoard } from "@/components/learn/SpeechBoard";

export const dynamic = "force-dynamic";

export default async function Speech({ params }: { params: Promise<{ id: string }> }) {
  const me = await requireAccount();
  const child = await getChild(me.id, (await params).id);
  if (!child) notFound();
  const words = (await listWords(child.id)).map((w) => w.label);
  return <SpeechBoard words={words} />;
}
