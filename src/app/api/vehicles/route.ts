import { NextRequest, NextResponse } from "next/server";
import { getDb, slugify } from "@/db";
import { ensureSeeded } from "@/db/seed";
import { searchVehicles } from "@/db/queries";
import { getCurrentUser } from "@/lib/auth";
import { bumpRealtimeVersion } from "@/lib/realtime";

export async function GET(req: NextRequest) {
  ensureSeeded();
  const sp = req.nextUrl.searchParams;
  const result = searchVehicles({
    category: sp.get("category") || undefined,
    brand: sp.get("brand") || undefined,
    model: sp.get("model") || undefined,
    variant: sp.get("variant") || undefined,
    district: sp.get("district") || undefined,
    locality: sp.get("locality") || undefined,
    fuel: sp.get("fuel") || undefined,
    transmission: sp.get("transmission") || undefined,
    bodyType: sp.get("bodyType") || undefined,
    ownership: sp.get("ownership") || undefined,
    condition: sp.get("condition") || undefined,
    sellerType: sp.get("sellerType") || undefined,
    yearMin: sp.get("yearMin") ? Number(sp.get("yearMin")) : undefined,
    yearMax: sp.get("yearMax") ? Number(sp.get("yearMax")) : undefined,
    priceMin: sp.get("priceMin") ? Number(sp.get("priceMin")) : undefined,
    priceMax: sp.get("priceMax") ? Number(sp.get("priceMax")) : undefined,
    kmMax: sp.get("kmMax") ? Number(sp.get("kmMax")) : undefined,
    q: sp.get("q") || undefined,
    sort: sp.get("sort") || undefined,
    page: sp.get("page") ? Number(sp.get("page")) : 1,
    limit: sp.get("limit") ? Number(sp.get("limit")) : 12,
  });
  return NextResponse.json(result);
}

export async function POST(req: NextRequest) {
  try {
    ensureSeeded();
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Please log in or register before submitting a listing." }, { status: 401 });
    }

    const body = await req.json();
    const db = getDb();

    const isDraft = Boolean(body.isDraft);
    const categorySlug = String(body.categorySlug || "").trim();
    const brandId = Number(body.brandId || 0);
    const modelName = String(body.modelName || "").trim();
    const variant = String(body.variant || "").trim();
    const year = Number(body.year || new Date().getFullYear());
    const priceInr = Number(body.priceInr || 0);
    const negotiable = body.negotiable !== false ? 1 : 0;
    const kmDriven = body.kmDriven !== "" && body.kmDriven != null ? Number(body.kmDriven) : null;
    const fuelType = String(body.fuelType || "Petrol").trim();
    const transmission = String(body.transmission || "Manual").trim();
    const bodyType = String(body.bodyType || "").trim();
    const ownershipCount = body.ownershipCount ? Number(body.ownershipCount) : 1;
    const conditionType = body.conditionType === "new" ? "new" : "used";
    const engineCc = body.engineCc ? Number(body.engineCc) : null;
    const loadCapacityKg = body.loadCapacityKg ? Number(body.loadCapacityKg) : null;
    const horsepower = body.horsepower ? Number(body.horsepower) : null;
    const rtoCode = String(body.rtoCode || "").trim();
    const insuranceValidUntil = String(body.insuranceValidUntil || "").trim();
    const description = String(body.description || "").trim();
    const districtId = Number(body.districtId || 0);
    const localityId = body.localityId ? Number(body.localityId) : null;
    const contactName = String(body.contactName || user.name).trim();
    const contactPhone = String(body.contactPhone || user.mobile || "").replace(/[^0-9]/g, "");
    const contactWhatsapp = String(body.contactWhatsapp || contactPhone).replace(/[^0-9]/g, "");
    const packageId = body.packageId ? Number(body.packageId) : null;
    const images: string[] = Array.isArray(body.images) ? body.images.filter(Boolean) : [];

    const category = db.prepare("SELECT id, name FROM vehicle_categories WHERE slug = ?").get(categorySlug) as any;
    const brand = db.prepare("SELECT id, name FROM brands WHERE id = ?").get(brandId) as any;
    const district = db.prepare("SELECT id, slug FROM districts WHERE id = ?").get(districtId) as any;

    if (!category || !brand || !district) {
      return NextResponse.json({ error: "Select valid vehicle category, manufacturer, and district." }, { status: 400 });
    }
    if (!modelName) {
      return NextResponse.json({ error: "Vehicle model is required." }, { status: 400 });
    }
    if (!isDraft && (priceInr <= 0 || Number.isNaN(priceInr))) {
      return NextResponse.json({ error: "Enter a valid selling price in INR." }, { status: 400 });
    }
    if (!isDraft && (!description || description.length < 15)) {
      return NextResponse.json({ error: "Please provide at least 15 characters in the description." }, { status: 400 });
    }
    if (!isDraft && (!contactPhone || contactPhone.length < 10)) {
      return NextResponse.json({ error: "Enter a valid 10-digit seller contact number." }, { status: 400 });
    }

    const freeSetting = db.prepare("SELECT value FROM site_settings WHERE key = 'free_launch_mode'").get() as { value?: string } | undefined;
    const isFreeLaunch = freeSetting ? freeSetting.value !== "0" : true;

    const pkg = packageId
      ? (db.prepare("SELECT id, price_inr, duration_days, featured_credits FROM packages WHERE id = ?").get(packageId) as any)
      : (db.prepare("SELECT id, price_inr, duration_days, featured_credits FROM packages WHERE slug = 'standard-individual'").get() as any);

    const sellerType = user.role === "business" && user.dealerId ? "dealer" : "individual";

    // Enforce dealer quota only when monetization is activated (not during Free Launch)
    if (!isFreeLaunch && sellerType === "dealer" && user.dealerId && !isDraft) {
      const dealerRow = db
        .prepare(
          `SELECT dl.listing_limit, (SELECT COUNT(*) FROM vehicles v WHERE v.dealer_id = dl.id AND v.status IN ('active','submitted','under_review')) AS used_slots
           FROM dealers dl WHERE dl.id = ?`
        )
        .get(user.dealerId) as any;
      if (dealerRow && dealerRow.used_slots >= dealerRow.listing_limit) {
        return NextResponse.json(
          { error: `Your dealer subscription limit (${dealerRow.listing_limit} listings) is reached. Upgrade your plan.` },
          { status: 400 }
        );
      }
    }

    const title = `${year} ${brand.name} ${modelName}${variant ? " " + variant : ""}`.trim();
    const refCode = `MM-TN-${Math.floor(100000 + Math.random() * 899999)}`;
    const slug = slugify(`${title}-${district.slug}-${refCode}`);

    const initialStatus = isDraft
      ? "draft"
      : !isFreeLaunch && pkg && pkg.price_inr > 0 && sellerType === "individual"
        ? "payment_pending"
        : "submitted";

    const durationDays = isFreeLaunch ? 60 : pkg?.duration_days || 30;

    const vehicleId = db.transaction(() => {
      const res = db
        .prepare(
          `INSERT INTO vehicles (
            reference_code, slug, user_id, dealer_id, seller_type, category_id, brand_id, model_name, variant, title,
            year, price_inr, negotiable, km_driven, fuel_type, transmission, body_type, ownership_count, condition_type,
            engine_cc, load_capacity_kg, horsepower, rto_code, insurance_valid_until, description,
            district_id, locality_id, contact_name, contact_phone, contact_whatsapp, package_id, status, expires_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now', '+' || ? || ' days'))`
        )
        .run(
          refCode,
          slug,
          user.id,
          sellerType === "dealer" ? user.dealerId : null,
          sellerType,
          category.id,
          brand.id,
          modelName,
          variant,
          title,
          year,
          priceInr || 0,
          negotiable,
          kmDriven,
          fuelType,
          transmission,
          bodyType,
          ownershipCount,
          conditionType,
          engineCc,
          loadCapacityKg,
          horsepower,
          rtoCode,
          insuranceValidUntil,
          description || "Draft vehicle listing",
          district.id,
          localityId,
          contactName,
          contactPhone || "9840000000",
          contactWhatsapp || contactPhone || "9840000000",
          pkg?.id || null,
          initialStatus,
          durationDays
        );

      const vid = Number(res.lastInsertRowid);
      const insertImg = db.prepare(
        `INSERT INTO vehicle_images (vehicle_id, file_path, alt_text, is_primary, sort_order) VALUES (?, ?, ?, ?, ?)`
      );
      images.forEach((imgPath, index) => {
        insertImg.run(vid, imgPath, title, index === 0 ? 1 : 0, index);
      });

      if (!isDraft && initialStatus === "submitted") {
        const dashUrl = user.role === "business" ? "/dashboard/business/" : "/dashboard/";
        db.prepare(
          `INSERT INTO notifications (user_id, title, body, link_url) VALUES (?, 'Listing Submitted for Review', ?, ?)`
        ).run(user.id, `${title} (${refCode}) has been submitted for admin approval.`, dashUrl);

        const admins = db.prepare("SELECT id FROM users WHERE role = 'admin'").all() as { id: number }[];
        for (const adm of admins) {
          db.prepare(
            `INSERT INTO notifications (user_id, title, body, link_url) VALUES (?, 'New Vehicle Listing Submitted', ?, '/admin/')`
          ).run(adm.id, `${title} (${refCode}) is waiting in the moderation queue.`);
        }
      }

      return vid;
    })();

    bumpRealtimeVersion();

    return NextResponse.json(
      {
        id: vehicleId,
        referenceCode: refCode,
        slug,
        status: initialStatus,
        requiresPayment: initialStatus === "payment_pending",
        packageAmount: initialStatus === "payment_pending" ? pkg?.price_inr || 0 : 0,
      },
      { status: 201 }
    );
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Failed to save listing." }, { status: 500 });
  }
}
