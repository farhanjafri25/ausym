import { redirect } from "next/navigation";
import Link from "next/link";
import { Shell } from "@/components/Shell";
import { ChildForm } from "@/components/ChildForm";
import { requireAccount } from "@/lib/auth";
import { listChildren } from "@/lib/children";
import { MAX_CHILDREN } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function NewChild({ searchParams }: { searchParams: Promise<{ from?: string }> }) {
  const me = await requireAccount();
  if ((await listChildren(me.id)).length >= MAX_CHILDREN) redirect("/children");
  const { from } = await searchParams;
  return (
    <Shell steps={me.onboarded_at ? undefined : 3}>
      <Link href={from === "settings" ? "/settings?tab=children" : "/children"} className="inline-flex min-h-11 items-center font-bold underline">← Back</Link>
      <ChildForm from={from} />
    </Shell>
  );
}
