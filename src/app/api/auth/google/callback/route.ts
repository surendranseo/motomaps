import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getDb } from "@/db";
import { createSessionCookie, hashPassword } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const code = req.nextUrl.searchParams.get("code");
  const state = req.nextUrl.searchParams.get("state");

  if (!clientId || !clientSecret || !code || !state) {
    return NextResponse.redirect(new URL("/login/?error=google_oauth_failed", req.url));
  }

  const cookieStore = await cookies();
  const rawState = cookieStore.get("mm_oauth_state")?.value;
  cookieStore.delete("mm_oauth_state");

  if (!rawState) {
    return NextResponse.redirect(new URL("/login/?error=google_state_expired", req.url));
  }

  let saved: { state: string; nextPath: string };
  try {
    saved = JSON.parse(rawState);
  } catch {
    return NextResponse.redirect(new URL("/login/?error=google_state_invalid", req.url));
  }

  if (saved.state !== state) {
    return NextResponse.redirect(new URL("/login/?error=google_state_mismatch", req.url));
  }

  const redirectUri = process.env.GOOGLE_REDIRECT_URI || new URL("/api/auth/google/callback/", req.url).toString();
  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
      grant_type: "authorization_code",
    }),
  });

  if (!tokenRes.ok) {
    return NextResponse.redirect(new URL("/login/?error=google_token_error", req.url));
  }
  const tokenData: any = await tokenRes.json();

  const userRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
    headers: { Authorization: `Bearer ${tokenData.access_token}` },
  });
  if (!userRes.ok) {
    return NextResponse.redirect(new URL("/login/?error=google_userinfo_error", req.url));
  }
  const profile: any = await userRes.json();
  const email = String(profile.email || "").trim().toLowerCase();
  const name = String(profile.name || "MotorMap User").trim();
  const googleId = String(profile.sub || "");

  if (!email || !profile.email_verified) {
    return NextResponse.redirect(new URL("/login/?error=google_email_unverified", req.url));
  }

  const db = getDb();
  let user = db.prepare("SELECT id, role FROM users WHERE LOWER(email) = ? LIMIT 1").get(email) as any;

  if (!user) {
    const randomPw = hashPassword(crypto.randomBytes(24).toString("hex"));
    const res = db
      .prepare(
        `INSERT INTO users (name, email, password_hash, role, google_id, email_verified, is_active)
         VALUES (?, ?, ?, 'customer', ?, 1, 1)`
      )
      .run(name, email, randomPw, googleId);
    user = { id: Number(res.lastInsertRowid), role: "customer" };
  } else {
    db.prepare("UPDATE users SET google_id = COALESCE(google_id, ?), email_verified = 1, is_active = 1 WHERE id = ?").run(
      googleId,
      user.id
    );
  }

  await createSessionCookie(user.id);
  const safeNext = saved.nextPath?.startsWith("/") ? saved.nextPath : "/dashboard/";
  return NextResponse.redirect(new URL(safeNext, req.url));
}
