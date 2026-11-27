import { NextRequest, NextResponse } from "next/server";
import { getDb, slugify } from "@/db";
import { getCurrentUser, hashPassword } from "@/lib/auth";
import { bumpRealtimeVersion } from "@/lib/realtime";

const ALLOWED_BANNER_PLACEMENTS = new Set([
  "homepage_top",
  "district_sponsor",
  "category_sponsor",
  "footer_promo",
]);

const ALLOWED_VEHICLE_STATUSES = new Set([
  "draft",
  "payment_pending",
  "submitted",
  "under_review",
  "active",
  "rejected",
  "expired",
  "paused",
  "sold",
]);

const ALLOWED_ENQUIRY_STATUSES = new Set(["new", "contacted", "in_progress", "closed"]);
const ALLOWED_REPORT_STATUSES = new Set(["open", "reviewed", "resolved", "dismissed"]);
const ALLOWED_TICKET_STATUSES = new Set(["open", "in_progress", "resolved"]);
const ALLOWED_SUB_STATUSES = new Set(["free_launch", "active", "expired", "cancelled"]);
const ALLOWED_USER_ROLES = new Set(["customer", "business", "admin"]);

export async function GET(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Admin privileges required." }, { status: 403 });
  }
  const q = String(req.nextUrl.searchParams.get("q") || "").trim().toLowerCase();
  const db = getDb();

  if (q) {
    const vehicles = db
      .prepare("SELECT id, reference_code, title, status, slug FROM vehicles WHERE LOWER(title) LIKE ? OR LOWER(reference_code) LIKE ? LIMIT 6")
      .all(`%${q}%`, `%${q}%`);
    const dealers = db
      .prepare("SELECT id, name, slug, approval_status FROM dealers WHERE LOWER(name) LIKE ? LIMIT 5")
      .all(`%${q}%`);
    const businesses = db
      .prepare("SELECT id, name, slug, approval_status FROM businesses WHERE LOWER(name) LIKE ? LIMIT 5")
      .all(`%${q}%`);
    const districts = db
      .prepare("SELECT id, name, tamil_name, slug FROM districts WHERE LOWER(name) LIKE ? OR LOWER(tamil_name) LIKE ? LIMIT 5")
      .all(`%${q}%`, `%${q}%`);
    return NextResponse.json({ vehicles, dealers, businesses, districts });
  }

  return NextResponse.json({ ok: true });
}

export async function PATCH(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Admin privileges required." }, { status: 403 });
  }
  const res = await handleAdminPatch(req, user);
  if (res.ok) bumpRealtimeVersion();
  return res;
}

async function handleAdminPatch(req: NextRequest, user: NonNullable<Awaited<ReturnType<typeof getCurrentUser>>>) {

  try {
    const body = await req.json();
    const entity = String(body.entity || "");
    const db = getDb();

    if (entity === "vehicle") {
      const id = Number(body.id);
      const v = db.prepare("SELECT user_id, title, reference_code FROM vehicles WHERE id = ?").get(id) as any;
      if (!v) return NextResponse.json({ error: "Vehicle not found" }, { status: 404 });

      if (body.status) {
        const nextStatus = String(body.status);
        if (!ALLOWED_VEHICLE_STATUSES.has(nextStatus)) {
          return NextResponse.json({ error: "Invalid vehicle status." }, { status: 400 });
        }
        db.prepare("UPDATE vehicles SET status = ?, rejection_reason = ?, updated_at = datetime('now') WHERE id = ?").run(
          nextStatus,
          nextStatus === "rejected" ? body.rejectionReason || "Rejected by moderation" : null,
          id
        );
        db.prepare("INSERT INTO notifications (user_id, title, body, link_url) VALUES (?, ?, ?, ?)").run(
          v.user_id,
          `Listing ${nextStatus === "active" ? "Approved" : nextStatus}`,
          `${v.title} (${v.reference_code}) status updated to ${nextStatus}.${body.rejectionReason ? " Reason: " + body.rejectionReason : ""}`,
          "/dashboard/seller/"
        );
      }
      if (body.isFeatured !== undefined) {
        db.prepare("UPDATE vehicles SET is_featured = ? WHERE id = ?").run(body.isFeatured ? 1 : 0, id);
      }
      if (body.isVerifiedListing !== undefined) {
        db.prepare("UPDATE vehicles SET is_verified_listing = ? WHERE id = ?").run(body.isVerifiedListing ? 1 : 0, id);
      }
      if (body.priceInr !== undefined && Number(body.priceInr) > 0) {
        db.prepare("UPDATE vehicles SET price_inr = ?, updated_at = datetime('now') WHERE id = ?").run(Math.round(Number(body.priceInr)), id);
      }
      return NextResponse.json({ ok: true });
    }

    if (entity === "vehicle_bulk") {
      const ids = Array.isArray(body.ids) ? body.ids.map(Number).filter((n: number) => Number.isFinite(n) && n > 0) : [];
      if (ids.length === 0) return NextResponse.json({ error: "Select at least one vehicle." }, { status: 400 });
      const action = String(body.action || "");

      if (action === "delete") {
        const del = db.prepare("DELETE FROM vehicles WHERE id = ?");
        const tx = db.transaction((list: number[]) => {
          for (const id of list) del.run(id);
        });
        tx(ids);
        return NextResponse.json({ ok: true, count: ids.length });
      }

      if (action === "feature" || action === "unfeature") {
        const upd = db.prepare("UPDATE vehicles SET is_featured = ? WHERE id = ?");
        const tx = db.transaction((list: number[]) => {
          for (const id of list) upd.run(action === "feature" ? 1 : 0, id);
        });
        tx(ids);
        return NextResponse.json({ ok: true, count: ids.length });
      }

      if (ALLOWED_VEHICLE_STATUSES.has(action)) {
        const reason = action === "rejected" ? String(body.rejectionReason || "Rejected by bulk moderation") : null;
        const getV = db.prepare("SELECT user_id, title, reference_code FROM vehicles WHERE id = ?");
        const upd = db.prepare("UPDATE vehicles SET status = ?, rejection_reason = ?, updated_at = datetime('now') WHERE id = ?");
        const notify = db.prepare("INSERT INTO notifications (user_id, title, body, link_url) VALUES (?, ?, ?, ?)");
        const tx = db.transaction((list: number[]) => {
          for (const id of list) {
            const v = getV.get(id) as any;
            if (!v) continue;
            upd.run(action, reason, id);
            notify.run(
              v.user_id,
              `Listing ${action === "active" ? "Approved" : action}`,
              `${v.title} (${v.reference_code}) status updated to ${action}.${reason ? " Reason: " + reason : ""}`,
              "/dashboard/seller/"
            );
          }
        });
        tx(ids);
        return NextResponse.json({ ok: true, count: ids.length });
      }

      return NextResponse.json({ error: "Unknown bulk action." }, { status: 400 });
    }

    if (entity === "dealer") {
      const id = Number(body.id);
      const existing = db.prepare("SELECT user_id, name, slug FROM dealers WHERE id = ?").get(id) as any;
      if (!existing) return NextResponse.json({ error: "Dealer not found" }, { status: 404 });

      db.prepare(
        `UPDATE dealers
         SET approval_status = COALESCE(?, approval_status),
             is_verified = COALESCE(?, is_verified),
             is_featured = COALESCE(?, is_featured),
             listing_limit = COALESCE(?, listing_limit)
         WHERE id = ?`
      ).run(
        body.approvalStatus ?? null,
        body.isVerified !== undefined ? (body.isVerified ? 1 : 0) : null,
        body.isFeatured !== undefined ? (body.isFeatured ? 1 : 0) : null,
        body.listingLimit !== undefined && body.listingLimit !== "" ? Number(body.listingLimit) : null,
        id
      );

      if (existing.slug) {
        db.prepare(
          `UPDATE businesses
           SET approval_status = COALESCE(?, approval_status),
               is_verified = COALESCE(?, is_verified),
               is_featured = COALESCE(?, is_featured)
           WHERE slug = ?`
        ).run(
          body.approvalStatus ?? null,
          body.isVerified !== undefined ? (body.isVerified ? 1 : 0) : null,
          body.isFeatured !== undefined ? (body.isFeatured ? 1 : 0) : null,
          existing.slug
        );
      }

      if (body.approvalStatus && existing.user_id) {
        db.prepare("INSERT INTO notifications (user_id, title, body, link_url) VALUES (?, ?, ?, ?)").run(
          existing.user_id,
          `Dealer Showroom ${body.approvalStatus}`,
          `${existing.name} approval status is now ${body.approvalStatus}.`,
          "/dashboard/dealer/"
        );
      }
      return NextResponse.json({ ok: true });
    }

    if (entity === "business") {
      const id = Number(body.id);
      const existing = db.prepare("SELECT user_id, name, slug FROM businesses WHERE id = ?").get(id) as any;
      if (!existing) return NextResponse.json({ error: "Business not found" }, { status: 404 });

      db.prepare(
        `UPDATE businesses
         SET approval_status = COALESCE(?, approval_status),
             is_verified = COALESCE(?, is_verified),
             is_featured = COALESCE(?, is_featured),
             claim_status = COALESCE(?, claim_status)
         WHERE id = ?`
      ).run(
        body.approvalStatus ?? null,
        body.isVerified !== undefined ? (body.isVerified ? 1 : 0) : null,
        body.isFeatured !== undefined ? (body.isFeatured ? 1 : 0) : null,
        body.claimStatus ?? null,
        id
      );

      if (existing.slug) {
        db.prepare(
          `UPDATE dealers
           SET approval_status = COALESCE(?, approval_status),
               is_verified = COALESCE(?, is_verified),
               is_featured = COALESCE(?, is_featured)
           WHERE slug = ?`
        ).run(
          body.approvalStatus ?? null,
          body.isVerified !== undefined ? (body.isVerified ? 1 : 0) : null,
          body.isFeatured !== undefined ? (body.isFeatured ? 1 : 0) : null,
          existing.slug
        );
      }

      if (body.approvalStatus && existing.user_id) {
        db.prepare("INSERT INTO notifications (user_id, title, body, link_url) VALUES (?, ?, ?, ?)").run(
          existing.user_id,
          `Business Listing ${body.approvalStatus}`,
          `${existing.name} approval status is now ${body.approvalStatus}.`,
          "/dashboard/business/"
        );
      }
      return NextResponse.json({ ok: true });
    }

    if (entity === "enquiry") {
      const id = Number(body.id);
      const leadStatus = String(body.leadStatus || "");
      if (!ALLOWED_ENQUIRY_STATUSES.has(leadStatus)) {
        return NextResponse.json({ error: "Invalid enquiry status." }, { status: 400 });
      }
      db.prepare("UPDATE enquiries SET lead_status = ?, owner_reply = COALESCE(?, owner_reply) WHERE id = ?").run(
        leadStatus,
        body.ownerReply !== undefined ? String(body.ownerReply) : null,
        id
      );
      return NextResponse.json({ ok: true });
    }

    if (entity === "district") {
      const id = Number(body.id);
      db.prepare("UPDATE districts SET name = ?, tamil_name = ?, description = ?, region = ? WHERE id = ?").run(
        body.name,
        body.tamilName,
        body.description,
        body.region,
        id
      );
      if (body.landmarkName || body.caption || body.filePath) {
        const existingImg = db.prepare("SELECT id FROM district_images WHERE district_id = ? AND is_primary = 1 LIMIT 1").get(id) as { id: number } | undefined;
        if (existingImg) {
          db.prepare(
            `UPDATE district_images
             SET landmark_name = COALESCE(?, landmark_name),
                 caption = COALESCE(?, caption),
                 alt_text = COALESCE(?, alt_text),
                 file_path = COALESCE(?, file_path),
                 source_url = COALESCE(?, source_url),
                 license_info = COALESCE(?, license_info),
                 photographer_credit = COALESCE(?, photographer_credit),
                 is_active = COALESCE(?, is_active)
             WHERE id = ?`
          ).run(
            body.landmarkName ?? null,
            body.caption ?? null,
            body.altText ?? null,
            body.filePath ?? null,
            body.sourceUrl ?? null,
            body.licenseInfo ?? null,
            body.photographerCredit ?? null,
            body.imageActive !== undefined ? (body.imageActive ? 1 : 0) : null,
            existingImg.id
          );
        } else if (body.filePath) {
          db.prepare(
            `INSERT INTO district_images (district_id, landmark_name, file_path, source_url, license_info, photographer_credit, alt_text, caption, is_primary, is_active)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?)`
          ).run(
            id,
            body.landmarkName || `${body.name} Landmark`,
            body.filePath,
            body.sourceUrl || "",
            body.licenseInfo || "MotorMap Upload",
            body.photographerCredit || "MotorMap",
            body.altText || `${body.name} landmark`,
            body.caption || "",
            body.imageActive !== undefined ? (body.imageActive ? 1 : 0) : 1
          );
        }
      }
      return NextResponse.json({ ok: true });
    }

    if (entity === "locality_add") {
      const districtId = Number(body.districtId);
      const name = String(body.name || "").trim();
      const localityType = String(body.localityType || "locality");
      if (!districtId || !name) return NextResponse.json({ error: "District and locality name required" }, { status: 400 });
      const slug = slugify(name);
      db.prepare("INSERT OR IGNORE INTO localities (district_id, name, slug, locality_type, is_active) VALUES (?, ?, ?, ?, 1)").run(
        districtId,
        name,
        slug,
        localityType
      );
      const row = db.prepare("SELECT * FROM localities WHERE district_id = ? AND slug = ?").get(districtId, slug);
      return NextResponse.json({ ok: true, locality: row });
    }

    if (entity === "locality_toggle") {
      db.prepare("UPDATE localities SET is_active = ? WHERE id = ?").run(body.isActive ? 1 : 0, Number(body.id));
      return NextResponse.json({ ok: true });
    }

    if (entity === "locality_delete") {
      db.prepare("DELETE FROM localities WHERE id = ?").run(Number(body.id));
      return NextResponse.json({ ok: true });
    }

    if (entity === "brand_add") {
      const name = String(body.name || "").trim();
      const segment = String(body.segment || "Car");
      const isPopular = body.isPopular ? 1 : 0;
      if (!name) return NextResponse.json({ error: "Brand name required" }, { status: 400 });
      const slug = slugify(name);
      db.prepare("INSERT OR IGNORE INTO brands (name, slug, segment, is_popular, is_active) VALUES (?, ?, ?, ?, 1)").run(
        name,
        slug,
        segment,
        isPopular
      );
      const row = db.prepare("SELECT id, name, slug, segment, is_popular AS isPopular, is_active FROM brands WHERE slug = ?").get(slug);
      return NextResponse.json({ ok: true, brand: row });
    }

    if (entity === "brand_toggle") {
      db.prepare("UPDATE brands SET is_popular = ?, is_active = ? WHERE id = ?").run(
        body.isPopular ? 1 : 0,
        body.isActive !== false ? 1 : 0,
        Number(body.id)
      );
      return NextResponse.json({ ok: true });
    }

    if (entity === "brand_delete") {
      const id = Number(body.id);
      const used = db.prepare("SELECT COUNT(*) AS cnt FROM vehicles WHERE brand_id = ?").get(id) as { cnt: number };
      if (used.cnt > 0) {
        return NextResponse.json({ error: `Cannot delete brand: ${used.cnt} vehicle listing(s) reference it.` }, { status: 409 });
      }
      db.prepare("DELETE FROM brands WHERE id = ?").run(id);
      return NextResponse.json({ ok: true });
    }

    if (entity === "model_add") {
      const brandId = Number(body.brandId);
      const categorySlug = String(body.categorySlug || "cars");
      const name = String(body.name || "").trim();
      if (!brandId || !name) return NextResponse.json({ error: "Brand and model required" }, { status: 400 });
      const slug = slugify(name);
      db.prepare("INSERT OR IGNORE INTO vehicle_models (brand_id, category_slug, name, slug, is_active) VALUES (?, ?, ?, ?, 1)").run(
        brandId,
        categorySlug,
        name,
        slug
      );
      const row = db.prepare("SELECT * FROM vehicle_models WHERE brand_id = ? AND slug = ?").get(brandId, slug);
      return NextResponse.json({ ok: true, model: row });
    }

    if (entity === "model_toggle") {
      db.prepare("UPDATE vehicle_models SET is_active = ? WHERE id = ?").run(body.isActive ? 1 : 0, Number(body.id));
      return NextResponse.json({ ok: true });
    }

    if (entity === "model_delete") {
      db.prepare("DELETE FROM vehicle_models WHERE id = ?").run(Number(body.id));
      return NextResponse.json({ ok: true });
    }

    if (entity === "package") {
      db.prepare(
        `UPDATE packages SET name = ?, price_inr = ?, duration_days = ?, listing_limit = ?, featured_credits = ?, description = ?, is_popular = ?, is_active = ? WHERE id = ?`
      ).run(
        String(body.name || "").trim(),
        Number(body.priceInr),
        Number(body.durationDays),
        Number(body.listingLimit),
        Number(body.featuredCredits ?? 0),
        String(body.description || ""),
        body.isPopular ? 1 : 0,
        body.isActive !== false ? 1 : 0,
        Number(body.id)
      );
      return NextResponse.json({ ok: true });
    }

    if (entity === "package_add") {
      const name = String(body.name || "").trim();
      const targetRole = String(body.targetRole || "seller");
      if (!name || !["seller", "dealer", "business"].includes(targetRole)) {
        return NextResponse.json({ error: "Valid package name and target role required." }, { status: 400 });
      }
      const slug = `${slugify(name)}-${Date.now().toString().slice(-4)}`;
      const res = db
        .prepare(
          `INSERT INTO packages (name, slug, target_role, price_inr, duration_days, listing_limit, featured_credits, description, is_popular, is_active)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`
        )
        .run(
          name,
          slug,
          targetRole,
          Math.max(0, Number(body.priceInr || 0)),
          Math.max(1, Number(body.durationDays || 30)),
          Math.max(1, Number(body.listingLimit || 1)),
          Math.max(0, Number(body.featuredCredits || 0)),
          String(body.description || ""),
          body.isPopular ? 1 : 0
        );
      const pkg = db.prepare("SELECT * FROM packages WHERE id = ?").get(res.lastInsertRowid);
      return NextResponse.json({ ok: true, pkg });
    }

    if (entity === "subscription_update") {
      const status = String(body.status || "");
      if (!ALLOWED_SUB_STATUSES.has(status)) {
        return NextResponse.json({ error: "Invalid subscription status." }, { status: 400 });
      }
      db.prepare("UPDATE subscriptions SET status = ? WHERE id = ?").run(status, Number(body.id));
      return NextResponse.json({ ok: true });
    }

    if (entity === "subscription_grant") {
      const userId = Number(body.userId);
      const packageId = Number(body.packageId);
      const pkg = db.prepare("SELECT * FROM packages WHERE id = ?").get(packageId) as any;
      const targetUser = db.prepare("SELECT id, name, email FROM users WHERE id = ?").get(userId) as any;
      if (!pkg || !targetUser) return NextResponse.json({ error: "User or package not found." }, { status: 404 });

      const expiresAt = new Date(Date.now() + (pkg.duration_days || 30) * 86400_000)
        .toISOString()
        .slice(0, 19)
        .replace("T", " ");
      const res = db
        .prepare(
          `INSERT INTO subscriptions (user_id, package_id, target_type, status, expires_at)
           VALUES (?, ?, ?, 'active', ?)`
        )
        .run(userId, packageId, pkg.target_role, expiresAt);

      const subscription = db
        .prepare(
          `SELECT s.*, u.name AS user_name, u.email AS user_email, pk.name AS package_name
           FROM subscriptions s
           JOIN users u ON u.id = s.user_id
           LEFT JOIN packages pk ON pk.id = s.package_id
           WHERE s.id = ?`
        )
        .get(res.lastInsertRowid);
      return NextResponse.json({ ok: true, subscription });
    }

    if (entity === "user") {
      const targetId = Number(body.id);
      if (targetId === user.id && (!body.isActive || (body.role && body.role !== "admin"))) {
        return NextResponse.json({ error: "You cannot suspend or demote your own active Super Admin account." }, { status: 400 });
      }
      if (body.role && !ALLOWED_USER_ROLES.has(String(body.role))) {
        return NextResponse.json({ error: "Invalid role." }, { status: 400 });
      }
      db.prepare("UPDATE users SET is_active = ?, role = COALESCE(?, role), email_verified = COALESCE(?, email_verified) WHERE id = ?").run(
        body.isActive ? 1 : 0,
        body.role ?? null,
        body.emailVerified !== undefined ? (body.emailVerified ? 1 : 0) : null,
        targetId
      );
      return NextResponse.json({ ok: true });
    }

    if (entity === "user_create") {
      const name = String(body.name || "").trim();
      const email = String(body.email || "").trim().toLowerCase();
      const mobile = body.mobile ? String(body.mobile).trim() : null;
      const password = String(body.password || "");
      const role = String(body.role || "customer");
      if (!name || !email || password.length < 8 || !ALLOWED_USER_ROLES.has(role)) {
        return NextResponse.json({ error: "Name, valid email, role, and 8+ character password are required." }, { status: 400 });
      }
      const exists = db.prepare("SELECT id FROM users WHERE LOWER(email) = ?").get(email);
      if (exists) return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
      const res = db
        .prepare(
          `INSERT INTO users (name, email, mobile, password_hash, role, email_verified, mobile_verified, is_active)
           VALUES (?, ?, ?, ?, ?, 1, 1, 1)`
        )
        .run(name, email, mobile || null, hashPassword(password), role);
      const created = db
        .prepare("SELECT id, name, email, mobile, role, is_active, email_verified, created_at FROM users WHERE id = ?")
        .get(res.lastInsertRowid);
      return NextResponse.json({ ok: true, user: created });
    }

    if (entity === "user_reset_password") {
      const targetId = Number(body.id);
      const password = String(body.password || "");
      if (password.length < 8) {
        return NextResponse.json({ error: "Password must be at least 8 characters." }, { status: 400 });
      }
      db.prepare("UPDATE users SET password_hash = ? WHERE id = ?").run(hashPassword(password), targetId);
      return NextResponse.json({ ok: true });
    }

    if (entity === "blog_save") {
      const title = String(body.title || "").trim();
      const category = String(body.category || "Buying Guide").trim();
      const excerpt = String(body.excerpt || "").trim();
      const content = String(body.content || "").trim();
      const isPublished = body.isPublished !== false ? 1 : 0;
      if (!title || !content) return NextResponse.json({ error: "Title and content required" }, { status: 400 });

      if (body.id) {
        db.prepare("UPDATE blog_posts SET title = ?, category = ?, excerpt = ?, content = ?, is_published = ? WHERE id = ?").run(
          title,
          category,
          excerpt,
          content,
          isPublished,
          Number(body.id)
        );
        const post = db.prepare("SELECT * FROM blog_posts WHERE id = ?").get(Number(body.id));
        return NextResponse.json({ ok: true, post });
      } else {
        const slug = `${slugify(title)}-${Date.now().toString().slice(-4)}`;
        const res = db
          .prepare("INSERT INTO blog_posts (title, slug, category, excerpt, content, cover_image, is_published) VALUES (?, ?, ?, ?, ?, '/vehicles/hero-banner.webp', ?)")
          .run(title, slug, category, excerpt, content, isPublished);
        const post = db.prepare("SELECT * FROM blog_posts WHERE id = ?").get(res.lastInsertRowid);
        return NextResponse.json({ ok: true, post });
      }
    }

    if (entity === "blog_toggle") {
      db.prepare("UPDATE blog_posts SET is_published = ? WHERE id = ?").run(body.isPublished ? 1 : 0, Number(body.id));
      return NextResponse.json({ ok: true });
    }

    if (entity === "blog_delete") {
      db.prepare("DELETE FROM blog_posts WHERE id = ?").run(Number(body.id));
      return NextResponse.json({ ok: true });
    }

    if (entity === "report") {
      const status = String(body.status || "");
      if (!ALLOWED_REPORT_STATUSES.has(status)) {
        return NextResponse.json({ error: "Invalid report status." }, { status: 400 });
      }
      const reportId = Number(body.id);
      db.prepare("UPDATE listing_reports SET status = ? WHERE id = ?").run(status, reportId);
      if (body.pauseVehicle) {
        const rep = db.prepare("SELECT vehicle_id FROM listing_reports WHERE id = ?").get(reportId) as { vehicle_id: number } | undefined;
        if (rep?.vehicle_id) {
          db.prepare("UPDATE vehicles SET status = 'paused', updated_at = datetime('now') WHERE id = ?").run(rep.vehicle_id);
        }
      }
      return NextResponse.json({ ok: true });
    }

    if (entity === "support") {
      const status = String(body.status || "");
      if (!ALLOWED_TICKET_STATUSES.has(status)) {
        return NextResponse.json({ error: "Invalid support ticket status." }, { status: 400 });
      }
      db.prepare("UPDATE support_tickets SET status = ?, admin_notes = ? WHERE id = ?").run(
        status,
        body.adminNotes !== undefined ? String(body.adminNotes) : null,
        Number(body.id)
      );
      return NextResponse.json({ ok: true });
    }

    if (entity === "support_delete") {
      db.prepare("DELETE FROM support_tickets WHERE id = ?").run(Number(body.id));
      return NextResponse.json({ ok: true });
    }

    if (entity === "vehicle_delete") {
      db.prepare("DELETE FROM vehicles WHERE id = ?").run(Number(body.id));
      return NextResponse.json({ ok: true });
    }

    if (entity === "dealer_delete") {
      db.prepare("DELETE FROM dealers WHERE id = ?").run(Number(body.id));
      return NextResponse.json({ ok: true });
    }

    if (entity === "business_delete") {
      db.prepare("DELETE FROM businesses WHERE id = ?").run(Number(body.id));
      return NextResponse.json({ ok: true });
    }

    if (entity === "category_add") {
      const kind = String(body.kind || "vehicle");
      const name = String(body.name || "").trim();
      const description = String(body.description || "").trim();
      if (!name) return NextResponse.json({ error: "Category name required" }, { status: 400 });
      const slug = slugify(name);
      if (kind === "business") {
        db.prepare("INSERT OR IGNORE INTO business_categories (name, slug, description, is_active) VALUES (?, ?, ?, 1)").run(
          name,
          slug,
          description
        );
        const category = db.prepare("SELECT * FROM business_categories WHERE slug = ?").get(slug);
        return NextResponse.json({ ok: true, category });
      } else {
        const group = String(body.categoryGroup || "Specialty");
        db.prepare(
          "INSERT OR IGNORE INTO vehicle_categories (name, slug, category_group, description, sort_order, is_active) VALUES (?, ?, ?, ?, 99, 1)"
        ).run(name, slug, group, description);
        const category = db.prepare("SELECT * FROM vehicle_categories WHERE slug = ?").get(slug);
        return NextResponse.json({ ok: true, category });
      }
    }

    if (entity === "category_toggle") {
      const table = body.kind === "business" ? "business_categories" : "vehicle_categories";
      db.prepare(`UPDATE ${table} SET is_active = ? WHERE id = ?`).run(body.isActive ? 1 : 0, Number(body.id));
      return NextResponse.json({ ok: true });
    }

    if (entity === "category_delete") {
      const id = Number(body.id);
      if (body.kind === "business") {
        const used = db.prepare("SELECT COUNT(*) AS cnt FROM businesses WHERE category_id = ?").get(id) as { cnt: number };
        if (used.cnt > 0) return NextResponse.json({ error: `Cannot delete: ${used.cnt} business(es) use this category.` }, { status: 409 });
        db.prepare("DELETE FROM business_categories WHERE id = ?").run(id);
      } else {
        const used = db.prepare("SELECT COUNT(*) AS cnt FROM vehicles WHERE category_id = ?").get(id) as { cnt: number };
        if (used.cnt > 0) return NextResponse.json({ error: `Cannot delete: ${used.cnt} vehicle(s) use this category.` }, { status: 409 });
        db.prepare("DELETE FROM vehicle_categories WHERE id = ?").run(id);
      }
      return NextResponse.json({ ok: true });
    }

    if (entity === "banner_save") {
      const title = String(body.title || "").trim();
      const subtitle = String(body.subtitle || "").trim();
      const ctaLabel = String(body.ctaLabel || "").trim();
      const ctaUrl = String(body.ctaUrl || "/").trim();
      const placement = String(body.placement || "homepage_top");
      const isActive = body.isActive !== false ? 1 : 0;
      if (!title) return NextResponse.json({ error: "Banner title required" }, { status: 400 });
      if (!ALLOWED_BANNER_PLACEMENTS.has(placement)) {
        return NextResponse.json({ error: "Invalid banner placement." }, { status: 400 });
      }

      if (body.id) {
        db.prepare(
          "UPDATE banners SET title = ?, subtitle = ?, cta_label = ?, cta_url = ?, placement = ?, is_active = ? WHERE id = ?"
        ).run(title, subtitle, ctaLabel, ctaUrl, placement, isActive, Number(body.id));
        const banner = db.prepare("SELECT * FROM banners WHERE id = ?").get(Number(body.id));
        return NextResponse.json({ ok: true, banner });
      } else {
        const res = db
          .prepare(
            "INSERT INTO banners (title, subtitle, cta_label, cta_url, placement, is_active) VALUES (?, ?, ?, ?, ?, ?)"
          )
          .run(title, subtitle, ctaLabel, ctaUrl, placement, isActive);
        const banner = db.prepare("SELECT * FROM banners WHERE id = ?").get(res.lastInsertRowid);
        return NextResponse.json({ ok: true, banner });
      }
    }

    if (entity === "banner_toggle") {
      db.prepare("UPDATE banners SET is_active = ? WHERE id = ?").run(body.isActive ? 1 : 0, Number(body.id));
      return NextResponse.json({ ok: true });
    }

    if (entity === "banner_delete") {
      db.prepare("DELETE FROM banners WHERE id = ?").run(Number(body.id));
      return NextResponse.json({ ok: true });
    }

    if (entity === "settings_save" && body.settings && typeof body.settings === "object") {
      const upsert = db.prepare(
        `INSERT INTO site_settings (key, value, updated_at) VALUES (?, ?, datetime('now'))
         ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')`
      );
      for (const [k, v] of Object.entries(body.settings)) {
        upsert.run(k, String(v ?? ""));
      }
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ error: "Unknown entity action" }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Admin request failed." }, { status: 500 });
  }
}
