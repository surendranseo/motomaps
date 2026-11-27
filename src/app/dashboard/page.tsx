import React from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/db";
import {
  getAllDistricts,
  getBrandsWithModels,
  getCategoriesWithCounts,
  getLocalitiesByDistrictSlugOrAll,
  getPackages,
  isFreeLaunchMode,
} from "@/db/queries";
import { CustomerDashboardClient } from "@/components/dashboards/CustomerDashboardClient";

export const dynamic = "force-dynamic";

export default async function CustomerDashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login/?next=/dashboard/");
  if (user.role === "admin") redirect("/admin/");
  if (user.role === "business") redirect("/dashboard/business/");

  const db = getDb();

  const myListings = db
    .prepare(
      `SELECT v.*, d.name AS district_name,
              (SELECT file_path FROM vehicle_images WHERE vehicle_id = v.id ORDER BY is_primary DESC, id ASC LIMIT 1) AS primary_image
       FROM vehicles v
       JOIN districts d ON d.id = v.district_id
       WHERE v.user_id = ?
       ORDER BY v.created_at DESC`
    )
    .all(user.id) as any[];

  const savedVehicles = db
    .prepare(
      `SELECT v.*, d.name AS district_name,
              (SELECT file_path FROM vehicle_images WHERE vehicle_id = v.id ORDER BY is_primary DESC, id ASC LIMIT 1) AS primary_image
       FROM saved_vehicles sv
       JOIN vehicles v ON v.id = sv.vehicle_id
       JOIN districts d ON d.id = v.district_id
       WHERE sv.user_id = ?
       ORDER BY sv.created_at DESC`
    )
    .all(user.id) as any[];

  const savedSearches = db
    .prepare("SELECT * FROM saved_searches WHERE user_id = ? ORDER BY created_at DESC")
    .all(user.id) as any[];

  const recentlyViewed = db
    .prepare(
      `SELECT v.*, d.name AS district_name,
              (SELECT file_path FROM vehicle_images WHERE vehicle_id = v.id ORDER BY is_primary DESC, id ASC LIMIT 1) AS primary_image
       FROM recently_viewed rv
       JOIN vehicles v ON v.id = rv.vehicle_id
       JOIN districts d ON d.id = v.district_id
       WHERE rv.user_id = ?
       ORDER BY rv.viewed_at DESC LIMIT 12`
    )
    .all(user.id) as any[];

  const sentEnquiries = db
    .prepare(
      `SELECT e.*, v.title AS vehicle_title
       FROM enquiries e
       LEFT JOIN vehicles v ON e.target_type = 'vehicle' AND v.id = e.target_id
       WHERE e.sender_user_id = ?
       ORDER BY e.created_at DESC`
    )
    .all(user.id) as any[];

  const receivedEnquiries = db
    .prepare(
      `SELECT e.*, v.title AS vehicle_title
       FROM enquiries e
       LEFT JOIN vehicles v ON e.target_type = 'vehicle' AND v.id = e.target_id
       WHERE e.owner_user_id = ?
       ORDER BY e.created_at DESC`
    )
    .all(user.id) as any[];

  const notifications = db
    .prepare("SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 20")
    .all(user.id) as any[];

  const { brands, models } = getBrandsWithModels();

  return (
    <CustomerDashboardClient
      user={user}
      myListings={myListings}
      savedVehicles={savedVehicles}
      savedSearches={savedSearches}
      recentlyViewed={recentlyViewed}
      sentEnquiries={sentEnquiries}
      receivedEnquiries={receivedEnquiries}
      notifications={notifications}
      packages={getPackages()}
      freeLaunch={isFreeLaunchMode()}
      catalog={{
        categories: getCategoriesWithCounts(),
        brands,
        models,
        districts: getAllDistricts(),
        localities: getLocalitiesByDistrictSlugOrAll(),
      }}
    />
  );
}
