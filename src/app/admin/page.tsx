import React from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/db";
import { AdminDashboardClient } from "@/components/dashboards/AdminDashboardClient";
import { getSiteSettings } from "@/db/queries";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/admin/login/");
  if (user.role !== "admin") redirect(user.role === "business" ? "/dashboard/business/" : "/dashboard/");

  const db = getDb();

  const vehicles = db
    .prepare(
      `SELECT v.*, d.name AS district_name
       FROM vehicles v
       JOIN districts d ON d.id = v.district_id
       ORDER BY v.created_at DESC`
    )
    .all() as any[];

  const dealers = db
    .prepare(
      `SELECT dl.*, d.name AS district_name
       FROM dealers dl
       JOIN districts d ON d.id = dl.district_id
       ORDER BY dl.created_at DESC`
    )
    .all() as any[];

  const businesses = db
    .prepare(
      `SELECT b.*, bc.name AS category_name, d.name AS district_name
       FROM businesses b
       JOIN business_categories bc ON bc.id = b.category_id
       JOIN districts d ON d.id = b.district_id
       ORDER BY b.created_at DESC`
    )
    .all() as any[];

  const districts = db
    .prepare(
      `SELECT d.*, di.landmark_name, di.file_path, di.source_url, di.license_info, di.photographer_credit, di.alt_text, di.caption, di.is_active AS image_active
       FROM districts d
       LEFT JOIN district_images di ON di.id = (
         SELECT id FROM district_images WHERE district_id = d.id ORDER BY is_primary DESC, id ASC LIMIT 1
       )
       ORDER BY d.name ASC`
    )
    .all() as any[];

  const localities = db
    .prepare("SELECT * FROM localities ORDER BY district_id ASC, name ASC")
    .all() as any[];

  const brands = db.prepare("SELECT id, name, slug, segment, is_popular AS isPopular FROM brands ORDER BY name ASC").all() as any[];
  const models = db.prepare("SELECT * FROM vehicle_models ORDER BY name ASC").all() as any[];
  const categories = db.prepare("SELECT * FROM vehicle_categories ORDER BY sort_order ASC").all() as any[];
  const packages = db.prepare("SELECT * FROM packages ORDER BY target_role ASC, price_inr ASC").all() as any[];

  const payments = db
    .prepare(
      `SELECT p.*, u.name AS user_name, pk.name AS package_name
       FROM payments p
       JOIN users u ON u.id = p.user_id
       LEFT JOIN packages pk ON pk.id = p.package_id
       ORDER BY p.created_at DESC`
    )
    .all() as any[];

  const users = db
    .prepare("SELECT id, name, email, mobile, role, is_active, email_verified, created_at FROM users ORDER BY id DESC")
    .all() as any[];

  const blogPosts = db.prepare("SELECT * FROM blog_posts ORDER BY id DESC").all() as any[];

  const reports = db
    .prepare(
      `SELECT lr.*, v.title AS vehicle_title, v.slug AS vehicle_slug, v.status AS vehicle_status
       FROM listing_reports lr
       LEFT JOIN vehicles v ON v.id = lr.vehicle_id
       ORDER BY lr.created_at DESC`
    )
    .all() as any[];

  const tickets = db.prepare("SELECT * FROM support_tickets ORDER BY created_at DESC").all() as any[];
  const businessCategories = db.prepare("SELECT * FROM business_categories ORDER BY name ASC").all() as any[];
  const banners = db.prepare("SELECT * FROM banners ORDER BY id DESC").all() as any[];
  const siteSettings = getSiteSettings();
  const analyticsRows = db
    .prepare("SELECT event_type, COUNT(*) AS count FROM analytics_events GROUP BY event_type")
    .all() as { event_type: string; count: number }[];
  const subscriptions = db
    .prepare(
      `SELECT s.*, u.name AS user_name, u.email AS user_email, pk.name AS package_name
       FROM subscriptions s
       JOIN users u ON u.id = s.user_id
       LEFT JOIN packages pk ON pk.id = s.package_id
       ORDER BY s.created_at DESC`
    )
    .all() as any[];
  const enquiries = db
    .prepare(
      `SELECT e.*,
              v.title AS vehicle_title,
              d.name AS dealer_name,
              b.name AS business_name
       FROM enquiries e
       LEFT JOIN vehicles v ON e.target_type = 'vehicle' AND v.id = e.target_id
       LEFT JOIN dealers d ON e.target_type = 'dealer' AND d.id = e.target_id
       LEFT JOIN businesses b ON e.target_type = 'business' AND b.id = e.target_id
       ORDER BY e.created_at DESC
       LIMIT 500`
    )
    .all() as any[];

  return (
    <AdminDashboardClient
      user={user}
      vehicles={vehicles}
      dealers={dealers}
      businesses={businesses}
      districts={districts}
      localities={localities}
      brands={brands}
      models={models}
      categories={categories}
      businessCategories={businessCategories}
      packages={packages}
      payments={payments}
      subscriptions={subscriptions}
      users={users}
      blogPosts={blogPosts}
      banners={banners}
      siteSettings={siteSettings}
      enquiries={enquiries}
      reports={reports}
      tickets={tickets}
      analyticsRows={analyticsRows}
    />
  );
}
