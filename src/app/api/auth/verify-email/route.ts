import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/db";
import { createSessionCookie } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { sendVerificationEmail } from "@/lib/mailer";

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") || "local";
  const rl = checkRateLimit(`verify-email:${ip}`, 20, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many attempts. Please wait a minute." }, { status: 429 });
  }

  const body = await req.json();
  const action = String(body.action || "verify");
  const email = String(body.email || "").trim().toLowerCase();
  const code = String(body.code || "").trim();

  if (!email) {
    return NextResponse.json({ error: "Email address is required." }, { status: 400 });
  }

  const db = getDb();
  const user = db.prepare("SELECT id, name, email, role, email_verified FROM users WHERE LOWER(email) = ? LIMIT 1").get(email) as any;
  if (!user) {
    return NextResponse.json({ error: "No account found with that email address." }, { status: 404 });
  }

  if (action === "resend") {
    const newCode = String(Math.floor(100000 + Math.random() * 900000));
    db.prepare(
      `INSERT INTO otp_tokens (target, purpose, code, expires_at) VALUES (?, 'verify_email', ?, datetime('now', '+15 minutes'))`
    ).run(email, newCode);
    const mailResult = await sendVerificationEmail(email, newCode, user.name);
    return NextResponse.json({
      ok: true,
      sentViaProvider: mailResult.sentViaProvider,
      testOtpPreview: mailResult.sentViaProvider ? undefined : newCode,
      message: mailResult.sentViaProvider
        ? `A new verification code was sent to ${email}.`
        : `New verification code generated for ${email}.`,
    });
  }

  if (!code || code.length < 6) {
    return NextResponse.json({ error: "Enter the 6-digit verification code." }, { status: 400 });
  }

  const token = db
    .prepare(
      `SELECT id FROM otp_tokens
       WHERE target = ? AND purpose = 'verify_email' AND code = ? AND consumed = 0 AND expires_at > datetime('now')
       ORDER BY id DESC LIMIT 1`
    )
    .get(email, code) as any;

  if (!token) {
    return NextResponse.json({ error: "Invalid or expired verification code." }, { status: 400 });
  }

  db.transaction(() => {
    db.prepare("UPDATE otp_tokens SET consumed = 1 WHERE id = ?").run(token.id);
    db.prepare("UPDATE users SET email_verified = 1, is_active = 1 WHERE id = ?").run(user.id);
  })();

  await createSessionCookie(user.id);

  const redirectTo =
    user.role === "admin" ? "/admin/" : user.role === "business" ? "/dashboard/business/" : "/dashboard/";

  return NextResponse.json({
    ok: true,
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
    redirectTo,
  });
}
