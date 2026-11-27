import React from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/db";
import {
  getAllDistricts,
  getBrandsWithModels,
  getBusinessCategoriesWithCounts,
  getCategoriesWithCounts,
  getLocalitiesByDistrictSlugOrAll,
  getPackages,
  isFreeLaunchMode,
} from "@/db/queries";
import { BusinessDashboardClient } from "@/components/dashboards/BusinessDashboardClient";

export const dynamic = "force-dynamic";

export default async function BusinessDashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login/?next=/dashboard/business/");
  if (user.role === "admin") redirect("/admin/");
  if (user.role !== "business") redirect("/dashboard/");

  const db = getDb();
  const bizRow = db.prepare("SELECT * FROM businesses WHERE user_id = ? LIMIT 1").get(user.id) as any;
  const dealerRow = db.prepare("SELECT * FROM dealers WHERE user_id = ? LIMIT 1").get(user.id) as any;

  const business = bizRow
    ? {
        ...bizRow,
        services: JSON.parse(bizRow.services_json || "[]"),
        gallery: JSON.parse(bizRow.gallery_json || "[]"),
      }
    : null;

  const dealer = dealerRow
    ? {
        ...dealerRow,
        services: JSON.parse(dealerRow.services_json || "[]"),
        gallery: JSON.parse(dealerRow.gallery_json || "[]"),
      }
    : null;

  const inventory = dealer
    ? (db
        .prepare("SELECT * FROM vehicles WHERE dealer_id = ? OR user_id = ? ORDER BY created_at DESC")
        .all(dealer.id, user.id) as any[])
    : (db.prepare("SELECT * FROM vehicles WHERE user_id = ? ORDER BY created_at DESC").all(user.id) as any[]);

  const enquiries = db
    .prepare(
      `SELECT e.*, v.title AS vehicle_title
       FROM enquiries e
       LEFT JOIN vehicles v ON e.target_type = 'vehicle' AND v.id = e.target_id
       WHERE e.owner_user_id = ?
       ORDER BY e.created_at DESC`
    )
    .all(user.id) as any[];

  const invIds = inventory.map((v) => v.id);
  const vehicleViews = inventory.reduce((s, v) => s + (v.views_count || 0), 0);
  let callClicks = business?.contact_clicks_count || 0;
  let whatsappClicks = 0;

  if (invIds.length > 0) {
    const placeholders = invIds.map(() => "?").join(",");
    const pRow = db
      .prepare(`SELECT COUNT(*) AS c FROM analytics_events WHERE event_type = 'vehicle_phone_click' AND target_id IN (${placeholders})`)
      .get(...invIds) as { c: number };
    const wRow = db
      .prepare(`SELECT COUNT(*) AS c FROM analytics_events WHERE event_type = 'vehicle_whatsapp_click' AND target_id IN (${placeholders})`)
      .get(...invIds) as { c: number };
    callClicks += pRow.c;
    whatsappClicks += wRow.c;
  }

  const { brands, models } = getBrandsWithModels();
  const districts = getAllDistricts();

  return (
    <BusinessDashboardClient
      user={user}
      business={business}
      dealer={dealer}
      inventory={inventory}
      businessCategories={getBusinessCategoriesWithCounts()}
      districts={districts}
      localities={getLocalitiesByDistrictSlugOrAll()}
      enquiries={enquiries}
      packages={getPackages()}
      freeLaunch={isFreeLaunchMode()}
      eventStats={{
        profileViews: business?.views_count || 0,
        callClicks,
        whatsappClicks,
        vehicleViews,
      }}
      catalog={{
        categories: getCategoriesWithCounts(),
        brands,
        models,
        districts,
        localities: getLocalitiesByDistrictSlugOrAll(),
      }}
    />
  );
}
