import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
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

const ALIAS_TITLES: Record<string, { name: string; description: string }> = {
  "electric-vehicles": {
    name: "Electric Vehicles",
    description: "Browse electric cars, electric motorcycles, and e-scooters available across Tamil Nadu.",
  },
  "agricultural-equipment": {
    name: "Agricultural Equipment & Tractors",
    description: "Explore farm tractors, harvesters, rotavators, and agricultural implements in Tamil Nadu.",
  },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> {
  const { category } = await params;
  const cats = getCategoriesWithCounts();
  const matched = cats.find((c) => c.slug === category) || ALIAS_TITLES[category];
  if (!matched) return { title: "Category Not Found" };
  return {
    title: `${matched.name} for Sale in Tamil Nadu`,
    description: matched.description,
  };
}

export default async function VehicleCategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ category: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { category } = await params;
  const sp = await searchParams;
  const flat: Record<string, string> = {};
  for (const [k, v] of Object.entries(sp)) {
    if (typeof v === "string" && v) flat[k] = v;
  }

  const categories = getCategoriesWithCounts();
  const matched = categories.find((c) => c.slug === category) || ALIAS_TITLES[category];
  if (!matched) notFound();

  const user = await getCurrentUser();
  const { brands, models } = getBrandsWithModels();
  const districts = getAllDistricts();
  const localities = getLocalitiesByDistrictSlugOrAll();

  const res = searchVehicles({
    category,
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
          title={`${matched.name} in Tamil Nadu`}
          description={matched.description}
          activeCategorySlug={category}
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
