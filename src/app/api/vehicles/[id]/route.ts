import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/db";
import { getCurrentUser } from "@/lib/auth";
import { bumpRealtimeVersion } from "@/lib/realtime";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const vehicleId = Number(id);
  const db = getDb();

  const existing = db.prepare("SELECT * FROM vehicles WHERE id = ?").get(vehicleId) as any;
  if (!existing) return NextResponse.json({ error: "Listing not found." }, { status: 404 });

  if (existing.user_id !== user.id && user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const action = String(body.action || "edit");

  if (action === "pause" && existing.status === "active") {
    db.prepare("UPDATE vehicles SET status = 'paused', updated_at = datetime('now') WHERE id = ?").run(vehicleId);
    bumpRealtimeVersion();
    return NextResponse.json({ ok: true, status: "paused" });
  }

  if (action === "resume" && existing.status === "paused") {
    db.prepare("UPDATE vehicles SET status = 'active', updated_at = datetime('now') WHERE id = ?").run(vehicleId);
    bumpRealtimeVersion();
    return NextResponse.json({ ok: true, status: "active" });
  }

  if (action === "resubmit" && ["rejected", "draft", "expired"].includes(existing.status)) {
    const nextDescription = body.description ? String(body.description).trim() : existing.description;
    db.prepare(
      "UPDATE vehicles SET status = 'submitted', rejection_reason = NULL, description = ?, updated_at = datetime('now') WHERE id = ?"
    ).run(nextDescription, vehicleId);
    const admins = db.prepare("SELECT id FROM users WHERE role = 'admin'").all() as { id: number }[];
    for (const adm of admins) {
      db.prepare(
        `INSERT INTO notifications (user_id, title, body, link_url) VALUES (?, 'Listing Resubmitted for Review', ?, '/admin/')`
      ).run(adm.id, `${existing.title} (${existing.reference_code}) was resubmitted for moderation.`);
    }
    bumpRealtimeVersion();
    return NextResponse.json({ ok: true, status: "submitted" });
  }

  if (action === "mark_sold") {
    db.prepare("UPDATE vehicles SET status = 'sold', updated_at = datetime('now') WHERE id = ?").run(vehicleId);
    bumpRealtimeVersion();
    return NextResponse.json({ ok: true, status: "sold" });
  }

  if (action === "renew") {
    db.prepare(
      `UPDATE vehicles SET status = CASE WHEN status = 'expired' THEN 'submitted' ELSE status END,
       expires_at = datetime('now', '+30 days'), updated_at = datetime('now') WHERE id = ?`
    ).run(vehicleId);
    bumpRealtimeVersion();
    return NextResponse.json({ ok: true });
  }

  if (action === "update_price" && body.priceInr) {
    const newPrice = Number(body.priceInr);
    if (newPrice <= 0) return NextResponse.json({ error: "Invalid price" }, { status: 400 });
    db.prepare("UPDATE vehicles SET price_inr = ?, updated_at = datetime('now') WHERE id = ?").run(newPrice, vehicleId);
    bumpRealtimeVersion();
    return NextResponse.json({ ok: true, priceInr: newPrice });
  }

  if (action === "update_photos" && Array.isArray(body.images)) {
    db.transaction(() => {
      db.prepare("DELETE FROM vehicle_images WHERE vehicle_id = ?").run(vehicleId);
      const ins = db.prepare(
        "INSERT INTO vehicle_images (vehicle_id, file_path, alt_text, is_primary, sort_order) VALUES (?, ?, ?, ?, ?)"
      );
      body.images.forEach((p: string, idx: number) => {
        ins.run(vehicleId, p, existing.title, idx === 0 ? 1 : 0, idx);
      });
    })();
    bumpRealtimeVersion();
    return NextResponse.json({ ok: true });
  }

  // General edit
  const priceInr = body.priceInr ? Number(body.priceInr) : existing.price_inr;
  const description = body.description ? String(body.description).trim() : existing.description;
  const kmDriven = body.kmDriven != null ? Number(body.kmDriven) : existing.km_driven;
  const negotiable = body.negotiable != null ? (body.negotiable ? 1 : 0) : existing.negotiable;

  db.prepare(
    `UPDATE vehicles SET price_inr = ?, description = ?, km_driven = ?, negotiable = ?, updated_at = datetime('now') WHERE id = ?`
  ).run(priceInr, description, kmDriven, negotiable, vehicleId);

  bumpRealtimeVersion();
  return NextResponse.json({ ok: true });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const vehicleId = Number(id);
  const db = getDb();

  const existing = db.prepare("SELECT * FROM vehicles WHERE id = ?").get(vehicleId) as any;
  if (!existing) return NextResponse.json({ error: "Listing not found." }, { status: 404 });

  if (existing.user_id !== user.id && user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  // Platform rule: active/sold paid records can be archived or deleted if draft/paused/rejected/expired
  if (user.role !== "admin" && existing.status === "sold") {
    return NextResponse.json(
      { error: "Sold listings are retained in transaction history and cannot be permanently deleted." },
      { status: 400 }
    );
  }

  db.prepare("DELETE FROM vehicles WHERE id = ?").run(vehicleId);
  bumpRealtimeVersion();
  return NextResponse.json({ ok: true });
}
