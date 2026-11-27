import React from "react";
import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { MarketplaceClient } from "@/components/vehicles/MarketplaceClient";
import {
  getAllDistricts,
  getBrandsWithModels,
  getCategoriesWithCounts,
  getLocalitiesByDistrictSlugOrAll,
  searchVehicles,
} from "@/db/queries";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/db";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Buy Vehicles in Tamil Nadu — Cars, Bikes, Commercial & Tractors",
  description:
    "Browse verified and individual vehicle listings across all 38 districts of Tamil Nadu. Filter by category, brand, price, fuel type, and district.",
};

export default async function VehiclesMarketplacePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const flat: Record<string, string> = {};
  for (const [k, v] of Object.entries(sp)) {
    if (typeof v === "string" && v) flat[k] = v;
  }

  const user = await getCurrentUser();
  const categories = getCategoriesWithCounts();
  const { brands, models } = getBrandsWithModels();
  const districts = getAllDistricts();
  const localities = getLocalitiesByDistrictSlugOrAll();

  const res = searchVehicles({
    category: flat.category,
    brand: flat.brand,
    model: flat.model,
    variant: flat.variant,
    district: flat.district,
    locality: flat.locality,
    fuel: flat.fuel,
    transmission: flat.transmission,
    bodyType: flat.bodyType,
    ownership: flat.ownership,
    condition: flat.condition,
    sellerType: flat.sellerType,
    yearMin: flat.yearMin ? Number(flat.yearMin) : undefined,
    yearMax: flat.yearMax ? Number(flat.yearMax) : undefined,
    priceMin: flat.priceMin ? Number(flat.priceMin) : undefined,
    priceMax: flat.priceMax ? Number(flat.priceMax) : undefined,
    kmMax: flat.kmMax ? Number(flat.kmMax) : undefined,
    engineCcMin: flat.engineCcMin ? Number(flat.engineCcMin) : undefined,
    loadCapacityMin: flat.loadCapacityMin ? Number(flat.loadCapacityMin) : undefined,
    horsepowerMin: flat.horsepowerMin ? Number(flat.horsepowerMin) : undefined,
    q: flat.q,
    sort: flat.sort,
    page: flat.page ? Number(flat.page) : 1,
    limit: 12,
  });

  let savedIds: number[] = [];
  if (user) {
    savedIds = (
      getDb().prepare("SELECT vehicle_id FROM saved_vehicles WHERE user_id = ?").all(user.id) as {
        vehicle_id: number;
      }[]
    ).map((r) => r.vehicle_id);
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F7FA]">
      <SiteHeader currentDistrictSlug={flat.district} />
      <main className="flex-1">
        <MarketplaceClient
          title="Vehicle Marketplace — Tamil Nadu"
          description="Discover cars, bikes, scooters, EVs, trucks, tractors, and machinery across all 38 Tamil Nadu districts."
          activeCategorySlug={flat.category || "all"}
          items={res.items}
          total={res.total}
          page={res.page}
          totalPages={res.totalPages}
          savedIds={savedIds}
          initialFilters={flat}
          categories={categories}
          brands={brands}
          models={models}
          districts={districts}
          localities={localities}
          isLoggedIn={Boolean(user)}
        />
      </main>
      <SiteFooter />
    </div>
  );
}
