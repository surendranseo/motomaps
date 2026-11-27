import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/db";
import { getCurrentUser } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  const body = await req.json();
  const vehicleId = Number(body.vehicleId || 0);
  const reason = String(body.reason || "").trim();
  const details = String(body.details || "").trim();
  const reporterEmail = String(body.reporterEmail || user?.email || "").trim();

  if (!vehicleId || !reason) {
    return NextResponse.json({ error: "Vehicle ID and reason are required." }, { status: 400 });
  }

  getDb()
    .prepare(
      `INSERT INTO listing_reports (vehicle_id, reporter_user_id, reporter_email, reason, details) VALUES (?, ?, ?, ?, ?)`
    )
    .run(vehicleId, user?.id || null, reporterEmail || null, reason, details);

  return NextResponse.json({ ok: true }, { status: 201 });
}
