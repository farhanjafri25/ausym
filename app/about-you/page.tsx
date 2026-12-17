import { Shell } from "@/components/Shell";
import { PipSays } from "@/components/Pip";
import { PersonaForm } from "@/components/PersonaForm";
import { requireAccount } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AboutYou() {
  const me = await requireAccount();
  return (
    <Shell steps={me.onboarded_at ? undefined : 2}>
      <PipSays>Tell me a little about you, so I can set things up the right way.</PipSays>
      <div className="card p-8"><PersonaForm role={me.role} name={me.name} /></div>
    </Shell>
  );
}
