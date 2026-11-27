import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/db";
import { checkRateLimit } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") || "local";
  const rl = checkRateLimit(`support:${ip}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many support requests. Please wait a minute." }, { status: 429 });
  }

  const body = await req.json();
  const name = String(body.name || "").trim();
  const email = String(body.email || "").trim();
  const phone = String(body.phone || "").trim();
  const subject = String(body.subject || "").trim();
  const category = String(body.category || "General").trim();
  const message = String(body.message || "").trim();

  if (!name || !email || !subject || !message) {
    return NextResponse.json({ error: "Name, email, subject, and message are required." }, { status: 400 });
  }

  const res = getDb()
    .prepare(
      `INSERT INTO support_tickets (name, email, phone, subject, category, message) VALUES (?, ?, ?, ?, ?, ?)`
    )
    .run(name, email, phone || null, subject, category, message);

  return NextResponse.json({ ok: true, id: Number(res.lastInsertRowid) }, { status: 201 });
}
