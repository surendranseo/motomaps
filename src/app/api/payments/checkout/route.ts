import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/db";
import { getCurrentUser } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const targetType = String(body.targetType || "vehicle_listing");
  const targetId = body.targetId ? Number(body.targetId) : null;
  const packageId = Number(body.packageId || 0);
  const paymentMethod = String(body.paymentMethod || "UPI");

  const db = getDb();
  const pkg = db.prepare("SELECT * FROM packages WHERE id = ? AND is_active = 1").get(packageId) as any;
  if (!pkg) return NextResponse.json({ error: "Selected package not found." }, { status: 404 });

  const amount = Number(pkg.price_inr);
  const gst = Math.round(amount * 0.18);
  const total = amount + gst;
  const invoiceNumber = `INV-MM-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 89999)}`;
  const txRef = `${paymentMethod.toUpperCase().replace(/[^A-Z]/g, "")}-${Date.now()}`;

  const paymentId = db.transaction(() => {
    const payRes = db
      .prepare(
        `INSERT INTO payments (invoice_number, user_id, package_id, target_type, target_id, amount_inr, gst_inr, total_inr, payment_method, transaction_ref, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'paid')`
      )
      .run(invoiceNumber, user.id, pkg.id, targetType, targetId, amount, gst, total, paymentMethod, txRef);

    if (targetType === "vehicle_listing" && targetId) {
      db.prepare(
        `UPDATE vehicles
         SET package_id = ?,
             is_featured = CASE WHEN ? > 0 THEN 1 ELSE is_featured END,
             status = CASE WHEN status IN ('draft','payment_pending') THEN 'submitted' ELSE status END,
             expires_at = datetime('now', '+' || ? || ' days'),
             updated_at = datetime('now')
         WHERE id = ? AND (user_id = ? OR ? = 'admin')`
      ).run(pkg.id, pkg.featured_credits, pkg.duration_days, targetId, user.id, user.role);
    } else if (targetType === "listing_renewal" && targetId) {
      db.prepare(
        `UPDATE vehicles
         SET status = CASE WHEN status IN ('expired','paused') THEN 'submitted' ELSE status END,
             is_featured = CASE WHEN ? > 0 THEN 1 ELSE is_featured END,
             expires_at = datetime('now', '+' || ? || ' days'),
             updated_at = datetime('now')
         WHERE id = ? AND (user_id = ? OR ? = 'admin')`
      ).run(pkg.featured_credits, pkg.duration_days, targetId, user.id, user.role);
    } else if (targetType === "dealer_subscription" && user.dealerId) {
      db.prepare(
        `UPDATE dealers
         SET package_id = ?, listing_limit = ?, is_featured = CASE WHEN ? >= 10 THEN 1 ELSE is_featured END,
             subscription_expires_at = datetime('now', '+' || ? || ' days')
         WHERE id = ?`
      ).run(pkg.id, pkg.listing_limit, pkg.featured_credits, pkg.duration_days, user.dealerId);
    } else if (targetType === "business_featured") {
      const bizId = targetId || user.businessId;
      if (bizId) {
        db.prepare(
          `UPDATE businesses
           SET package_id = ?, is_featured = CASE WHEN ? > 0 THEN 1 ELSE is_featured END,
               featured_until = datetime('now', '+' || ? || ' days')
           WHERE id = ? AND (user_id = ? OR ? = 'admin')`
        ).run(pkg.id, pkg.featured_credits, pkg.duration_days, bizId, user.id, user.role);
      }
    }

    db.prepare(
      `INSERT INTO notifications (user_id, title, body, link_url) VALUES (?, 'Payment Confirmed', ?, ?)`
    ).run(
      user.id,
      `Invoice ${invoiceNumber} for ${pkg.name} (₹${total}) processed successfully.`,
      `/dashboard/${user.role === "admin" ? "seller" : user.role}/`
    );

    return Number(payRes.lastInsertRowid);
  })();

  return NextResponse.json({
    ok: true,
    paymentId,
    invoiceNumber,
    transactionRef: txRef,
    amountInr: amount,
    gstInr: gst,
    totalInr: total,
  });
}
