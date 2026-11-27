import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/db";
import { ensureSeeded } from "@/db/seed";
import { createSessionCookie, verifyPassword } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { sendVerificationEmail } from "@/lib/mailer";

export async function POST(req: NextRequest) {
  try {
    ensureSeeded();
    const ip = req.headers.get("x-forwarded-for") || "local";
    const rl = checkRateLimit(`login:${ip}`, 15, 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: `Too many login attempts. Please retry in ${rl.retryAfterSeconds}s.` },
        { status: 429 }
      );
    }

    const body = await req.json();
    const identifier = String(body.identifier || body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    const portal = String(body.portal || "").trim().toLowerCase();

    if (!identifier || !password) {
      return NextResponse.json({ error: "Email address and password are required." }, { status: 400 });
    }

    const cleanMobile = identifier.replace(/[^0-9]/g, "");
    const db = getDb();
    const user = db
      .prepare(
        `SELECT id, name, email, mobile, password_hash, role, email_verified, is_active
         FROM users
         WHERE LOWER(email) = ? OR (mobile IS NOT NULL AND mobile = ?)
         LIMIT 1`
      )
      .get(identifier, cleanMobile || identifier) as any;

    if (!user || !verifyPassword(password, user.password_hash)) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    if (!user.email_verified) {
      const otpCode = String(Math.floor(100000 + Math.random() * 900000));
      db.prepare(
        `INSERT INTO otp_tokens (target, purpose, code, expires_at) VALUES (?, 'verify_email', ?, datetime('now', '+15 minutes'))`
      ).run(user.email, otpCode);
      const mailResult = await sendVerificationEmail(user.email, otpCode, user.name);
      return NextResponse.json(
        {
          error: "Please verify your email address to activate your account.",
          requiresEmailVerification: true,
          email: user.email,
          testOtpPreview: mailResult.sentViaProvider ? undefined : otpCode,
        },
        { status: 403 }
      );
    }

    if (!user.is_active) {
      return NextResponse.json({ error: "This account is suspended. Contact support." }, { status: 403 });
    }

    if (portal === "admin" && user.role !== "admin") {
      return NextResponse.json(
        { error: "Access denied. Super Admin privileges are required for this portal." },
        { status: 403 }
      );
    }

    await createSessionCookie(user.id);

    const dashboardByRole: Record<string, string> = {
      customer: "/dashboard/",
      business: "/dashboard/business/",
      admin: "/admin/",
    };

    return NextResponse.json({
      user: { id: user.id, name: user.name, email: user.email, mobile: user.mobile, role: user.role },
      redirectTo: dashboardByRole[user.role] || "/dashboard/",
    });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Login failed." }, { status: 500 });
  }
}
