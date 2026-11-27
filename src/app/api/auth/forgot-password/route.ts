import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/db";
import { hashPassword } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { sendVerificationEmail } from "@/lib/mailer";

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") || "local";
  const rl = checkRateLimit(`forgot:${ip}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many requests. Try again shortly." }, { status: 429 });
  }

  const body = await req.json();
  const db = getDb();
  const step = body.step || "request";
  const rawIdentifier = String(body.identifier || body.email || "").trim().toLowerCase();

  if (step === "request") {
    const identifier = rawIdentifier;
    if (!identifier) {
      return NextResponse.json({ error: "Enter your registered email or mobile number." }, { status: 400 });
    }
    const cleanMobile = identifier.replace(/[^0-9]/g, "");
    const user = db
      .prepare("SELECT id, name, email, mobile FROM users WHERE LOWER(email) = ? OR mobile = ? LIMIT 1")
      .get(identifier, cleanMobile || identifier) as any;

    let devPreviewOtp: string | undefined;
    if (user) {
      const code = String(Math.floor(100000 + Math.random() * 900000));
      db.prepare(
        `INSERT INTO otp_tokens (target, purpose, code, expires_at) VALUES (?, 'password_reset', ?, datetime('now', '+15 minutes'))`
      ).run(user.email || user.mobile, code);
      if (user.email) {
        const mailResult = await sendVerificationEmail(user.email, code, user.name || "MotorMap User");
        if (!mailResult.sentViaProvider) {
          devPreviewOtp = code;
        }
      } else {
        devPreviewOtp = code;
      }
    }

    return NextResponse.json({
      ok: true,
      message: "If an account matches that email or mobile, a 6-digit verification code has been generated.",
      devPreviewOtp,
    });
  }

  if (step === "reset") {
    const identifier = rawIdentifier;
    const code = String(body.code || "").trim();
    const newPassword = String(body.newPassword || "");

    if (newPassword.length < 8) {
      return NextResponse.json({ error: "Password must be at least 8 characters." }, { status: 400 });
    }

    const cleanMobile = identifier.replace(/[^0-9]/g, "");
    const user = db
      .prepare("SELECT id, email, mobile FROM users WHERE LOWER(email) = ? OR mobile = ? LIMIT 1")
      .get(identifier, cleanMobile || identifier) as any;

    if (!user) {
      return NextResponse.json({ error: "Invalid verification code or account." }, { status: 400 });
    }

    const token = db
      .prepare(
        `SELECT id FROM otp_tokens
         WHERE (target = ? OR target = ?) AND purpose = 'password_reset' AND code = ? AND consumed = 0 AND expires_at > datetime('now')
         ORDER BY id DESC LIMIT 1`
      )
      .get(user.email, user.mobile, code) as any;

    if (!token) {
      return NextResponse.json({ error: "Invalid or expired verification code." }, { status: 400 });
    }

    db.transaction(() => {
      db.prepare("UPDATE otp_tokens SET consumed = 1 WHERE id = ?").run(token.id);
      db.prepare("UPDATE users SET password_hash = ? WHERE id = ?").run(hashPassword(newPassword), user.id);
    })();

    return NextResponse.json({ ok: true, message: "Password reset successful. You may now log in." });
  }

  return NextResponse.json({ error: "Invalid step." }, { status: 400 });
}
