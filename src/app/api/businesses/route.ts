import { NextRequest, NextResponse } from "next/server";
import { getDb, slugify } from "@/db";
import { getCurrentUser } from "@/lib/auth";
import { ensureSeeded } from "@/db/seed";
import { bumpRealtimeVersion } from "@/lib/realtime";

export async function POST(req: NextRequest) {
  ensureSeeded();
  const user = await getCurrentUser();
  const body = await req.json();
  const db = getDb();

  const name = String(body.name || "").trim();
  const categoryId = Number(body.categoryId || 0);
  const districtId = Number(body.districtId || 0);
  const localityId = body.localityId ? Number(body.localityId) : null;
  const phone = String(body.phone || "").replace(/[^0-9]/g, "");
  const whatsapp = String(body.whatsapp || phone).replace(/[^0-9]/g, "");
  const email = String(body.email || user?.email || "").trim();
  const website = String(body.website || "").trim();
  const address = String(body.address || "").trim();
  const description = String(body.description || "").trim();
  const workingHours = String(body.workingHours || "Mon-Sat: 9:00 AM - 8:00 PM").trim();
  const logoUrl = body.logoUrl ? String(body.logoUrl) : null;
  const coverUrl = body.coverUrl ? String(body.coverUrl) : null;
  const gallery = Array.isArray(body.gallery) ? body.gallery.filter(Boolean) : [];
  const packageId = body.packageId ? Number(body.packageId) : null;
  const services = Array.isArray(body.services)
    ? body.services
    : String(body.servicesText || "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

  if (!name || !categoryId || !districtId || phone.length < 10) {
    return NextResponse.json(
      { error: "Business name, category, district, and valid 10-digit phone are required." },
      { status: 400 }
    );
  }

  const district = db.prepare("SELECT slug FROM districts WHERE id = ?").get(districtId) as { slug: string } | undefined;
  const uniqueCode = Math.floor(100 + Math.random() * 899);
  const slug = `${slugify(name)}-${district?.slug || "tn"}-${uniqueCode}`;
  const freeSetting = db.prepare("SELECT value FROM site_settings WHERE key = 'free_launch_mode'").get() as { value?: string } | undefined;
  const isFreeLaunch = freeSetting ? freeSetting.value !== "0" : true;
  const pkg = packageId
    ? (db.prepare("SELECT id, price_inr FROM packages WHERE id = ?").get(packageId) as { id: number; price_inr: number } | undefined)
    : (db.prepare("SELECT id, price_inr FROM packages WHERE slug = 'business-basic'").get() as { id: number; price_inr: number } | undefined);

  const catRow = db.prepare("SELECT slug FROM business_categories WHERE id = ?").get(categoryId) as { slug: string } | undefined;
  const isDealership = catRow?.slug === "vehicle-dealerships";

  const bizId = db.transaction(() => {
    const res = db
      .prepare(
        `INSERT INTO businesses (user_id, name, slug, category_id, description, logo_url, cover_url, address, district_id, locality_id, phone, whatsapp, email, website, working_hours, services_json, gallery_json, approval_status, claim_status, package_id)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?, ?)`
      )
      .run(
        user?.id || null,
        name,
        slug,
        categoryId,
        description,
        logoUrl,
        coverUrl,
        address,
        districtId,
        localityId,
        phone,
        whatsapp,
        email || null,
        website || null,
        workingHours,
        JSON.stringify(services),
        JSON.stringify(gallery),
        user ? "claimed" : "pending_claim",
        pkg?.id || null
      );

    const insertedId = Number(res.lastInsertRowid);

    if (user && isDealership && !user.dealerId) {
      db.prepare(
        `INSERT OR IGNORE INTO dealers (user_id, name, slug, dealer_type, brands_csv, description, logo_url, cover_url, address, district_id, locality_id, phone, whatsapp, website, opening_hours, services_json, gallery_json, is_verified, is_featured, approval_status, listing_limit)
         VALUES (?, ?, ?, 'Multi-brand dealers', '', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0, 'pending', 100)`
      ).run(
        user.id,
        name,
        slug,
        description,
        logoUrl,
        coverUrl,
        address,
        districtId,
        localityId,
        phone,
        whatsapp,
        website || null,
        workingHours,
        JSON.stringify(services),
        JSON.stringify(gallery)
      );
    }

    if (user) {
      db.prepare(
        `INSERT INTO notifications (user_id, title, body, link_url) VALUES (?, 'Service Submission Received', ?, '/dashboard/business/')`
      ).run(user.id, `${name} (Ref: MM-BIZ-${insertedId}) has been submitted for admin review.`);
    }

    const admins = db.prepare("SELECT id FROM users WHERE role = 'admin'").all() as { id: number }[];
    for (const adm of admins) {
      db.prepare(
        `INSERT INTO notifications (user_id, title, body, link_url) VALUES (?, 'New Business Submission', ?, '/admin/')`
      ).run(adm.id, `${name} (${district?.slug || "TN"}) is waiting for business directory approval.`);
    }

    return insertedId;
  })();

  bumpRealtimeVersion();

  return NextResponse.json(
    {
      ok: true,
      id: bizId,
      referenceCode: `MM-BIZ-${bizId}`,
      slug,
      requiresPayment: !isFreeLaunch && Boolean(pkg && pkg.price_inr > 0),
      packageAmount: isFreeLaunch ? 0 : pkg?.price_inr || 0,
      message: "Business submitted for admin approval.",
    },
    { status: 201 }
  );
}

export async function PATCH(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const db = getDb();

  if (body.action === "claim" && body.businessId) {
    const biz = db.prepare("SELECT id, claim_status FROM businesses WHERE id = ?").get(Number(body.businessId)) as any;
    if (!biz) return NextResponse.json({ error: "Business not found." }, { status: 404 });
    if (biz.claim_status === "claimed") {
      return NextResponse.json({ error: "This business profile has already been claimed." }, { status: 400 });
    }
    db.prepare("UPDATE businesses SET user_id = ?, claim_status = 'pending_claim' WHERE id = ?").run(user.id, biz.id);
    return NextResponse.json({ ok: true, message: "Claim request submitted for admin review." });
  }

  if (!user.businessId && !user.dealerId) {
    return NextResponse.json({ error: "Business profile not linked to your account." }, { status: 403 });
  }

  const name = String(body.name || "").trim();
  const categoryId = Number(body.categoryId || 0);
  const districtId = Number(body.districtId || 0);
  const localityId = body.localityId ? Number(body.localityId) : null;
  const phone = String(body.phone || "").trim();
  const whatsapp = String(body.whatsapp || phone).trim();
  const email = String(body.email || "").trim();
  const website = String(body.website || "").trim();
  const address = String(body.address || "").trim();
  const description = String(body.description || "").trim();
  const workingHours = String(body.workingHours || "").trim();
  const services = Array.isArray(body.services) ? body.services : [];
  const gallery = Array.isArray(body.gallery) ? body.gallery : null;

  if (user.businessId) {
    db.prepare(
      `UPDATE businesses
       SET name = COALESCE(NULLIF(?, ''), name),
           category_id = COALESCE(NULLIF(?, 0), category_id),
           district_id = COALESCE(NULLIF(?, 0), district_id),
           locality_id = ?,
           phone = COALESCE(NULLIF(?, ''), phone),
           whatsapp = ?, email = ?, website = ?, address = ?, description = ?, working_hours = ?,
           services_json = ?,
           logo_url = COALESCE(?, logo_url),
           cover_url = COALESCE(?, cover_url),
           gallery_json = COALESCE(?, gallery_json)
       WHERE id = ?`
    ).run(
      name,
      categoryId,
      districtId,
      localityId,
      phone,
      whatsapp,
      email,
      website,
      address,
      description,
      workingHours,
      JSON.stringify(services),
      body.logoUrl || null,
      body.coverUrl || null,
      gallery ? JSON.stringify(gallery) : null,
      user.businessId
    );
  }

  if (user.dealerId) {
    db.prepare(
      `UPDATE dealers
       SET name = COALESCE(NULLIF(?, ''), name),
           dealer_type = COALESCE(NULLIF(?, ''), dealer_type),
           brands_csv = COALESCE(?, brands_csv),
           district_id = COALESCE(NULLIF(?, 0), district_id),
           locality_id = ?,
           phone = COALESCE(NULLIF(?, ''), phone),
           whatsapp = ?, website = ?, address = ?, description = ?, opening_hours = ?,
           services_json = ?,
           logo_url = COALESCE(?, logo_url),
           cover_url = COALESCE(?, cover_url),
           gallery_json = COALESCE(?, gallery_json)
       WHERE id = ?`
    ).run(
      name,
      body.dealerType ? String(body.dealerType) : "",
      body.brandsCsv !== undefined ? String(body.brandsCsv) : null,
      districtId,
      localityId,
      phone,
      whatsapp,
      website,
      address,
      description,
      workingHours,
      JSON.stringify(services),
      body.logoUrl || null,
      body.coverUrl || null,
      gallery ? JSON.stringify(gallery) : null,
      user.dealerId
    );
  }

  bumpRealtimeVersion();
  return NextResponse.json({ ok: true });
}
