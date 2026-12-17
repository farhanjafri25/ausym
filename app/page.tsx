import { redirect } from "next/navigation";
import { currentAccount } from "@/lib/auth";
import { listChildren } from "@/lib/children";

export const dynamic = "force-dynamic";

export default async function Home() {
  const me = await currentAccount();
  if (!me) redirect("/signin");
  if (!me.role || !me.name) redirect("/about-you");
  const kids = await listChildren(me.id);
  redirect(kids.length ? "/choose" : "/children");
}
