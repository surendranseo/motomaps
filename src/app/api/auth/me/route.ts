import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/db";
import { getCurrentUser, hashPassword, verifyPassword } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  return NextResponse.json({ user });
}

export async function PATCH(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const db = getDb();

  if (body.action === "change_password") {
    const currentPassword = String(body.currentPassword || "");
    const newPassword = String(body.newPassword || "");
    if (newPassword.length < 8) {
      return NextResponse.json({ error: "New password must be at least 8 characters." }, { status: 400 });
    }
    const row = db.prepare("SELECT password_hash FROM users WHERE id = ?").get(user.id) as { password_hash: string };
    if (!verifyPassword(currentPassword, row.password_hash)) {
      return NextResponse.json({ error: "Current password is incorrect." }, { status: 400 });
    }
    db.prepare("UPDATE users SET password_hash = ? WHERE id = ?").run(hashPassword(newPassword), user.id);
    return NextResponse.json({ ok: true, message: "Password updated." });
  }

  const name = String(body.name || user.name).trim();
  const districtId = body.districtId ? Number(body.districtId) : user.districtId;
  const localityId = body.localityId ? Number(body.localityId) : user.localityId;

  db.prepare("UPDATE users SET name = ?, district_id = ?, locality_id = ? WHERE id = ?").run(
    name,
    districtId,
    localityId,
    user.id
  );

  return NextResponse.json({ ok: true });
}
