import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/db";
import { getCurrentUser } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT e.*, v.title AS vehicle_title, v.slug AS vehicle_slug
       FROM enquiries e
       LEFT JOIN vehicles v ON e.target_type = 'vehicle' AND v.id = e.target_id
       WHERE e.owner_user_id = ? OR e.sender_user_id = ?
       ORDER BY e.created_at DESC`
    )
    .all(user.id, user.id);
  return NextResponse.json({ enquiries: rows });
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") || "local";
  const rl = checkRateLimit(`enquiry:${ip}`, 20, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Rate limit exceeded. Please try again later." }, { status: 429 });
  }

  const user = await getCurrentUser();
  const body = await req.json();
  const targetType = String(body.targetType || "vehicle");
  const targetId = Number(body.targetId || 0);
  const senderName = String(body.senderName || user?.name || "").trim();
  const senderPhone = String(body.senderPhone || user?.mobile || "").replace(/[^0-9]/g, "");
  const senderEmail = String(body.senderEmail || user?.email || "").trim();
  const message = String(body.message || "").trim();

  if (!["vehicle", "dealer", "business"].includes(targetType) || !targetId) {
    return NextResponse.json({ error: "Invalid enquiry target." }, { status: 400 });
  }
  if (!senderName || senderPhone.length < 10 || !message) {
    return NextResponse.json({ error: "Name, valid 10-digit mobile number, and message are required." }, { status: 400 });
  }

  const db = getDb();
  let ownerUserId: number | null = null;
  let targetTitle = "Listing";

  if (targetType === "vehicle") {
    const v = db.prepare("SELECT user_id, title FROM vehicles WHERE id = ?").get(targetId) as any;
    if (!v) return NextResponse.json({ error: "Vehicle not found." }, { status: 404 });
    ownerUserId = v.user_id;
    targetTitle = v.title;
  } else if (targetType === "dealer") {
    const d = db.prepare("SELECT user_id, name FROM dealers WHERE id = ?").get(targetId) as any;
    if (!d) return NextResponse.json({ error: "Dealer not found." }, { status: 404 });
    ownerUserId = d.user_id;
    targetTitle = d.name;
  } else if (targetType === "business") {
    const b = db.prepare("SELECT user_id, name FROM businesses WHERE id = ?").get(targetId) as any;
    if (!b) return NextResponse.json({ error: "Business not found." }, { status: 404 });
    ownerUserId = b.user_id;
    targetTitle = b.name;
  }

  const res = db
    .prepare(
      `INSERT INTO enquiries (target_type, target_id, owner_user_id, sender_user_id, sender_name, sender_phone, sender_email, message)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(targetType, targetId, ownerUserId, user?.id || null, senderName, senderPhone, senderEmail || null, message);

  if (ownerUserId) {
    db.prepare(
      `INSERT INTO notifications (user_id, title, body, link_url) VALUES (?, ?, ?, ?)`
    ).run(
      ownerUserId,
      `New Enquiry on ${targetTitle}`,
      `${senderName} (${senderPhone}): ${message.slice(0, 100)}`,
      targetType === "dealer" ? "/dashboard/dealer/" : targetType === "business" ? "/dashboard/business/" : "/dashboard/seller/"
    );
  }

  return NextResponse.json({ ok: true, id: Number(res.lastInsertRowid) }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const id = Number(body.id || 0);
  const db = getDb();
  const enq = db.prepare("SELECT * FROM enquiries WHERE id = ?").get(id) as any;
  if (!enq) return NextResponse.json({ error: "Enquiry not found." }, { status: 404 });

  if (enq.owner_user_id !== user.id && user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const leadStatus = body.leadStatus && ["new", "contacted", "in_progress", "closed"].includes(body.leadStatus)
    ? body.leadStatus
    : enq.lead_status;
  const ownerReply = body.ownerReply !== undefined ? String(body.ownerReply) : enq.owner_reply;

  db.prepare("UPDATE enquiries SET lead_status = ?, owner_reply = ? WHERE id = ?").run(leadStatus, ownerReply, id);
  return NextResponse.json({ ok: true });
}
