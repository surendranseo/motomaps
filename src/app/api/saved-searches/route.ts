import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/db";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ searches: [] });
  const searches = getDb()
    .prepare("SELECT * FROM saved_searches WHERE user_id = ? ORDER BY created_at DESC")
    .all(user.id);
  return NextResponse.json({ searches });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Please log in to save searches." }, { status: 401 });
  const body = await req.json();
  const name = String(body.name || "Saved Search").trim();
  const queryString = String(body.queryString || "").trim();
  const res = getDb()
    .prepare("INSERT INTO saved_searches (user_id, name, query_string) VALUES (?, ?, ?)")
    .run(user.id, name, queryString);
  return NextResponse.json({ id: Number(res.lastInsertRowid), ok: true }, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const id = Number(req.nextUrl.searchParams.get("id") || 0);
  getDb().prepare("DELETE FROM saved_searches WHERE id = ? AND user_id = ?").run(id, user.id);
  return NextResponse.json({ ok: true });
}
