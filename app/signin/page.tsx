import { redirect } from "next/navigation";
import { Shell } from "@/components/Shell";
import { PipSays } from "@/components/Pip";
import { SignInForm } from "@/components/SignInForm";
import { currentAccount } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function SignIn() {
  if (await currentAccount()) redirect("/");
  return (
    <Shell>
      <PipSays>Hi, I&apos;m Pip! Let&apos;s set things up together. It only takes a minute.</PipSays>
      <SignInForm />
    </Shell>
  );
}
