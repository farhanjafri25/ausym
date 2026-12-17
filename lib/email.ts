// Sends the sign-in code with Resend. Without RESEND_API_KEY (local dev) the code is printed to the server log instead.
export async function sendCodeEmail(to: string, code: string) {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM || "Ausym <no-reply@no-reply.onecv.co>";
  if (!key) {
    console.log(`\n[dev email] Sign-in code for ${to}: ${code}\n`);
    return { ok: true as const, dev: true };
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from,
      to,
      subject: `Your Ausym sign-in code: ${code}`,
      html: `<div style="font-family:Arial,sans-serif;max-width:420px;margin:auto;padding:24px;color:#2B3A4A">
        <h2 style="margin:0 0 8px">Welcome to Ausym</h2>
        <p>Use this code to sign in. It works for 10 minutes.</p>
        <p style="font-size:34px;font-weight:800;letter-spacing:8px;background:#BFDDF8;border-radius:16px;padding:14px;text-align:center">${code}</p>
        <p style="color:#5a6a7a;font-size:13px">If you didn't ask for this, you can ignore this email.</p></div>`,
      text: `Your Ausym sign-in code is ${code}. It works for 10 minutes.`,
    }),
  });
  if (!res.ok) {
    console.error("Resend error", res.status, await res.text());
    return { ok: false as const };
  }
  return { ok: true as const, dev: false };
}
