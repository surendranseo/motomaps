import crypto from "node:crypto";
import { cookies, headers } from "next/headers";
import { getDb } from "@/db";

export type UserRole = "customer" | "business" | "admin";

export interface SessionUser {
  id: number;
  name: string;
  email: string | null;
  mobile: string | null;
  role: UserRole;
  businessKind: string | null;
  emailVerified: boolean;
  mobileVerified: boolean;
  districtId: number | null;
  localityId: number | null;
  dealerId: number | null;
  businessId: number | null;
}

const SESSION_COOKIE = "mm_session";
const SECRET = process.env.SESSION_SECRET || "motormap-in-tn-dev-secret-2026-change-prod";

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, expectedHex] = stored.split(":");
  if (!salt || !expectedHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHex, "hex");
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function signToken(sessionId: string): string {
  const sig = crypto.createHmac("sha256", SECRET).update(sessionId).digest("hex");
  return `${sessionId}.${sig}`;
}

function verifySignedToken(cookieValue: string): string | null {
  const parts = cookieValue.split(".");
  if (parts.length !== 2) return null;
  const [sessionId, sig] = parts;
  const expectedSig = crypto.createHmac("sha256", SECRET).update(sessionId).digest("hex");
  const a = Buffer.from(sig, "hex");
  const b = Buffer.from(expectedSig, "hex");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  return sessionId;
}

export async function createSessionCookie(userId: number): Promise<void> {
  const db = getDb();
  const sessionId = crypto.randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 19)
    .replace("T", " ");

  db.prepare("INSERT INTO sessions (id, user_id, expires_at) VALUES (?, ?, ?)").run(
    sessionId,
    userId,
    expiresAt
  );

  const cookieStore = await cookies();
  const hdrs = await headers();
  const proto = hdrs.get("x-forwarded-proto");
  const origin = hdrs.get("origin") || hdrs.get("referer") || "";
  const isHttps = proto === "https" || origin.startsWith("https://");

  cookieStore.set(SESSION_COOKIE, signToken(sessionId), {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttps,
    path: "/",
    maxAge: 7 * 24 * 60 * 60,
  });
}

export async function destroySession(): Promise<void> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(SESSION_COOKIE)?.value;
  if (raw) {
    const sid = verifySignedToken(raw);
    if (sid) {
      getDb().prepare("DELETE FROM sessions WHERE id = ?").run(sid);
    }
  }
  cookieStore.delete(SESSION_COOKIE);
}

export async function getCurrentUser(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(SESSION_COOKIE)?.value;
  if (!raw) return null;

  const sessionId = verifySignedToken(raw);
  if (!sessionId) return null;

  const db = getDb();
  const row = db
    .prepare(
      `SELECT u.id, u.name, u.email, u.mobile, u.role, u.business_kind, u.email_verified, u.mobile_verified,
              u.district_id, u.locality_id,
              (SELECT d.id FROM dealers d WHERE d.user_id = u.id LIMIT 1) AS dealer_id,
              (SELECT b.id FROM businesses b WHERE b.user_id = u.id LIMIT 1) AS business_id
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.id = ? AND s.expires_at > datetime('now') AND u.is_active = 1
       LIMIT 1`
    )
    .get(sessionId) as any;

  if (!row) return null;

  return {
    id: row.id,
    name: row.name,
    email: row.email,
    mobile: row.mobile,
    role: row.role as UserRole,
    businessKind: row.business_kind ?? null,
    emailVerified: Boolean(row.email_verified),
    mobileVerified: Boolean(row.mobile_verified),
    districtId: row.district_id,
    localityId: row.locality_id,
    dealerId: row.dealer_id ?? null,
    businessId: row.business_id ?? null,
  };
}
