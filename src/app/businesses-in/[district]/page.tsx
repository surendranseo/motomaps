import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { BusinessDirectoryView } from "@/components/businesses/BusinessDirectoryView";
import {
  getAllDistricts,
  getBusinessCategoriesWithCounts,
  getDistrictBySlug,
  searchBusinesses,
} from "@/db/queries";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ district: string }>;
}): Promise<Metadata> {
  const { district } = await params;
  const dist = getDistrictBySlug(district);
  if (!dist) return { title: "District Not Found" };
  return {
    title: `Automotive Businesses in ${dist.name} (${dist.tamilName})`,
    description: `Find service centres, garages, rentals, spare parts, detailing, tyre shops, and EV charging in ${dist.name}, Tamil Nadu.`,
  };
}

export default async function BusinessesInDistrictPage({
  params,
  searchParams,
}: {
  params: Promise<{ district: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { district } = await params;
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q : "";

  const dist = getDistrictBySlug(district);
  if (!dist) notFound();

  const categories = getBusinessCategoriesWithCounts();
  const districts = getAllDistricts();
  const businesses = searchBusinesses({ district, q: q || undefined });

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F7FA]">
      <SiteHeader currentDistrictSlug={district} />
      <main className="flex-1">
        <BusinessDirectoryView
          title={`Automotive Businesses in ${dist.name}`}
          description={`Explore verified garages, service centres, rentals, spare parts suppliers, and workshops across ${dist.name} (${dist.tamilName}).`}
          businesses={businesses}
          categories={categories}
          districts={districts}
          activeDistrict={district}
          query={q}
          actionPath={`/businesses-in/${district}/`}
        />
      </main>
      <SiteFooter />
    </div>
  );
}
