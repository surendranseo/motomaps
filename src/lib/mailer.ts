export async function sendVerificationEmail(toEmail: string, code: string, name: string): Promise<{ sentViaProvider: boolean }> {
  const resendKey = process.env.RESEND_API_KEY;
  if (resendKey) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: process.env.EMAIL_FROM || "MotorMap <no-reply@motormap.in>",
          to: [toEmail],
          subject: "Verify your MotorMap account",
          text: `Hello ${name},\n\nYour MotorMap email verification code is: ${code}\nThis code expires in 15 minutes.\n\nMotorMap — Find. List. Connect.`,
        }),
      });
      if (res.ok) return { sentViaProvider: true };
    } catch {
      // fallback below
    }
  }

  const webhook = process.env.EMAIL_WEBHOOK_URL;
  if (webhook) {
    try {
      const res = await fetch(webhook, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ to: toEmail, name, code, purpose: "email_verification" }),
      });
      if (res.ok) return { sentViaProvider: true };
    } catch {
      // fallback below
    }
  }

  return { sentViaProvider: false };
}
