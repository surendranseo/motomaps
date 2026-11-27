import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/db";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ ids: [] });
  const rows = getDb()
    .prepare("SELECT vehicle_id FROM saved_vehicles WHERE user_id = ?")
    .all(user.id) as { vehicle_id: number }[];
  return NextResponse.json({ ids: rows.map((r) => r.vehicle_id) });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Please log in to save vehicles." }, { status: 401 });
  }
  const body = await req.json();
  const vehicleId = Number(body.vehicleId || 0);
  if (!vehicleId) return NextResponse.json({ error: "Invalid vehicle" }, { status: 400 });

  const db = getDb();
  const exists = db
    .prepare("SELECT id FROM saved_vehicles WHERE user_id = ? AND vehicle_id = ?")
    .get(user.id, vehicleId) as any;

  if (exists) {
    db.prepare("DELETE FROM saved_vehicles WHERE id = ?").run(exists.id);
    return NextResponse.json({ saved: false });
  } else {
    db.prepare("INSERT INTO saved_vehicles (user_id, vehicle_id) VALUES (?, ?)").run(user.id, vehicleId);
    return NextResponse.json({ saved: true });
  }
}
