import type { MetadataRoute } from "next";
import {
  getAllDistricts,
  getBlogPosts,
  getBusinessCategoriesWithCounts,
  getCategoriesWithCounts,
  searchBusinesses,
  searchDealers,
  searchVehicles,
} from "@/db/queries";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://motormap.in";
  const staticRoutes = [
    "/",
    "/vehicles/",
    "/districts/",
    "/dealers/",
    "/businesses/",
    "/sell/",
    "/submit/",
    "/register-business/",
    "/about/",
    "/how-it-works/",
    "/pricing/",
    "/contact/",
    "/faqs/",
    "/guides/",
    "/blog/",
    "/privacy-policy/",
    "/terms/",
    "/refund-policy/",
    "/seller-guidelines/",
    "/cookie-policy/",
    "/listing-rules/",
  ];

  const entries: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: `${base}${route}`,
    changeFrequency: route === "/" || route === "/vehicles/" ? "daily" : "weekly",
    priority: route === "/" ? 1 : 0.8,
  }));

  for (const c of getCategoriesWithCounts()) {
    entries.push({ url: `${base}/vehicles/${c.slug}/`, changeFrequency: "daily", priority: 0.85 });
  }
  entries.push({ url: `${base}/vehicles/electric-vehicles/`, changeFrequency: "daily", priority: 0.85 });
  entries.push({ url: `${base}/vehicles/agricultural-equipment/`, changeFrequency: "daily", priority: 0.8 });

  for (const d of getAllDistricts()) {
    entries.push({ url: `${base}/districts/${d.slug}/`, changeFrequency: "daily", priority: 0.9 });
    entries.push({ url: `${base}/businesses-in/${d.slug}/`, changeFrequency: "weekly", priority: 0.75 });
  }

  for (const bc of getBusinessCategoriesWithCounts()) {
    entries.push({ url: `${base}/businesses/${bc.slug}/`, changeFrequency: "weekly", priority: 0.75 });
  }

  for (const v of searchVehicles({ limit: 48 }).items) {
    entries.push({ url: `${base}/vehicle/${v.slug}/`, changeFrequency: "daily", priority: 0.8 });
  }

  for (const dl of searchDealers()) {
    entries.push({ url: `${base}/dealer/${dl.slug}/`, changeFrequency: "weekly", priority: 0.75 });
  }

  for (const bz of searchBusinesses()) {
    entries.push({ url: `${base}/business/${bz.slug}/`, changeFrequency: "weekly", priority: 0.75 });
  }

  for (const post of getBlogPosts()) {
    entries.push({ url: `${base}/blog/${post.slug}/`, changeFrequency: "monthly", priority: 0.65 });
  }

  return entries;
}
