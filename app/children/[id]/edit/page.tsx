import { notFound } from "next/navigation";
import Link from "next/link";
import { Shell } from "@/components/Shell";
import { ChildForm } from "@/components/ChildForm";
import { requireAccount } from "@/lib/auth";
import { getChild } from "@/lib/children";

export const dynamic = "force-dynamic";

export default async function EditChild({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ from?: string }> }) {
  const me = await requireAccount();
  const { id } = await params;
  const { from } = await searchParams;
  const child = await getChild(me.id, id);
  if (!child) notFound();
  return (
    <Shell steps={me.onboarded_at ? undefined : 3}>
      <Link href={from === "settings" ? "/settings?tab=children" : "/children"} className="inline-flex min-h-11 items-center font-bold underline">← Back</Link>
      <ChildForm child={child} from={from} />
    </Shell>
  );
}
