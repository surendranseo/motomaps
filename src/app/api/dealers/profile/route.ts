import { NextRequest, NextResponse } from "next/server";
import { getDb, slugify } from "@/db";
import { getCurrentUser } from "@/lib/auth";
import { bumpRealtimeVersion } from "@/lib/realtime";

export async function PATCH(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || !user.dealerId) {
    return NextResponse.json({ error: "Dealer account required." }, { status: 403 });
  }
  const body = await req.json();
  const db = getDb();

  if (body.action === "add_staff") {
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim();
    const mobile = String(body.mobile || "").trim();
    const roleTitle = String(body.roleTitle || "Sales Executive").trim();
    if (!name || !email) {
      return NextResponse.json({ error: "Staff name and email are required." }, { status: 400 });
    }
    const res = db
      .prepare(
        `INSERT INTO dealer_staff (dealer_id, name, email, mobile, role_title, can_manage_inventory, can_manage_leads, can_manage_billing)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        user.dealerId,
        name,
        email,
        mobile || null,
        roleTitle,
        body.canManageInventory ? 1 : 0,
        body.canManageLeads ? 1 : 0,
        body.canManageBilling ? 1 : 0
      );
    return NextResponse.json({ ok: true, id: Number(res.lastInsertRowid) });
  }

  if (body.action === "remove_staff" && body.staffId) {
    db.prepare("DELETE FROM dealer_staff WHERE id = ? AND dealer_id = ?").run(Number(body.staffId), user.dealerId);
    return NextResponse.json({ ok: true });
  }

  const name = String(body.name || "").trim();
  const dealerType = String(body.dealerType || "Multi-brand dealers").trim();
  const brandsCsv = String(body.brandsCsv || "").trim();
  const description = String(body.description || "").trim();
  const address = String(body.address || "").trim();
  const districtId = Number(body.districtId || 0);
  const localityId = body.localityId ? Number(body.localityId) : null;
  const phone = String(body.phone || "").trim();
  const whatsapp = String(body.whatsapp || phone).trim();
  const website = String(body.website || "").trim();
  const openingHours = String(body.openingHours || "Mon-Sat: 9:30 AM - 8:00 PM").trim();
  const logoUrl = body.logoUrl || null;
  const coverUrl = body.coverUrl || null;
  const services = Array.isArray(body.services) ? body.services : [];

  if (!name || !districtId || !phone) {
    return NextResponse.json({ error: "Dealer name, district, and phone are required." }, { status: 400 });
  }

  db.prepare(
    `UPDATE dealers
     SET name = ?, dealer_type = ?, brands_csv = ?, description = ?, address = ?, district_id = ?, locality_id = ?,
         phone = ?, whatsapp = ?, website = ?, opening_hours = ?,
         logo_url = COALESCE(?, logo_url), cover_url = COALESCE(?, cover_url),
         services_json = ?
     WHERE id = ?`
  ).run(
    name,
    dealerType,
    brandsCsv,
    description,
    address,
    districtId,
    localityId,
    phone,
    whatsapp,
    website,
    openingHours,
    logoUrl,
    coverUrl,
    JSON.stringify(services),
    user.dealerId
  );

  bumpRealtimeVersion();
  return NextResponse.json({ ok: true });
}
