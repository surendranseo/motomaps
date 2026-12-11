import React from "react";
import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { BusinessDirectoryView } from "@/components/businesses/BusinessDirectoryView";
import {
  getAllDistricts,
  getBusinessCategoriesWithCounts,
  getMainCitiesWithCounts,
  searchBusinesses,
} from "@/db/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Automotive Business Directory in Tamil Nadu",
  description:
    "Find car service centres, bike garages, rental companies, spare parts suppliers, detailing, tyre shops, towing, insurance, and EV charging stations across Tamil Nadu.",
};

export default async function BusinessesDirectoryPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q : "";
  const district = typeof sp.district === "string" ? sp.district : "";

  const categories = getBusinessCategoriesWithCounts();
  const districts = getAllDistricts();
  const mainCities = getMainCitiesWithCounts();
  const businesses = searchBusinesses({ q: q || undefined, district: district || undefined });

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F7FA]">
      <SiteHeader currentDistrictSlug={district} />
      <main className="flex-1">
        <BusinessDirectoryView
          title="Automotive Business Directory"
          description="Discover service centres, repair garages, rental companies, detailing studios, tyre centres, towing, and EV charging hubs across Tamil Nadu."
          businesses={businesses}
          categories={categories}
          districts={districts}
          mainCities={mainCities}
          activeDistrict={district}
          query={q}
        />
      </main>
      <SiteFooter />
    </div>
  );
}
