import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/db";
import { getCurrentUser } from "@/lib/auth";

const ALLOWED_EVENTS = new Set([
  "vehicle_view",
  "vehicle_phone_click",
  "vehicle_whatsapp_click",
  "dealer_view",
  "dealer_phone_click",
  "business_view",
  "business_phone_click",
]);

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    const body = await req.json();
    const eventType = String(body.eventType || "");
    const targetType = String(body.targetType || "");
    const targetId = Number(body.targetId || 0);

    if (!ALLOWED_EVENTS.has(eventType) || !targetId) {
      return NextResponse.json({ error: "Invalid event" }, { status: 400 });
    }

    const db = getDb();
    db.prepare(
      `INSERT INTO analytics_events (event_type, target_type, target_id, actor_user_id) VALUES (?, ?, ?, ?)`
    ).run(eventType, targetType, targetId, user?.id || null);

    if (eventType === "vehicle_view") {
      db.prepare("UPDATE vehicles SET views_count = views_count + 1 WHERE id = ?").run(targetId);
      if (user) {
        db.prepare(
          `INSERT INTO recently_viewed (user_id, vehicle_id, viewed_at) VALUES (?, ?, datetime('now'))
           ON CONFLICT(user_id, vehicle_id) DO UPDATE SET viewed_at = datetime('now')`
        ).run(user.id, targetId);
      }
    } else if (eventType === "vehicle_phone_click" || eventType === "vehicle_whatsapp_click") {
      db.prepare("UPDATE vehicles SET contact_clicks_count = contact_clicks_count + 1 WHERE id = ?").run(targetId);
    } else if (eventType === "business_view") {
      db.prepare("UPDATE businesses SET views_count = views_count + 1 WHERE id = ?").run(targetId);
    } else if (eventType === "business_phone_click") {
      db.prepare("UPDATE businesses SET contact_clicks_count = contact_clicks_count + 1 WHERE id = ?").run(targetId);
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
