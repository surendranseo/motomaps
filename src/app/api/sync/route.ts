import { NextResponse } from "next/server";
import { getDb } from "@/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const db = getDb();
    const row = db
      .prepare("SELECT value FROM site_settings WHERE key = 'realtime_version' LIMIT 1")
      .get() as { value: string } | undefined;
    return NextResponse.json(
      { v: row?.value || "0" },
      { headers: { "Cache-Control": "no-store, no-cache, must-revalidate" } }
    );
  } catch {
    return NextResponse.json(
      { v: "0" },
      { headers: { "Cache-Control": "no-store, no-cache, must-revalidate" } }
    );
  }
}
