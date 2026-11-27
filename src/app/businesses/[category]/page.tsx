import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { BusinessDirectoryView } from "@/components/businesses/BusinessDirectoryView";
import {
  getAllDistricts,
  getBusinessCategoriesWithCounts,
  searchBusinesses,
} from "@/db/queries";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> {
  const { category } = await params;
  const cats = getBusinessCategoriesWithCounts();
  const matched = cats.find((c) => c.slug === category);
  if (!matched) return { title: "Category Not Found" };
  return {
    title: `${matched.name} in Tamil Nadu — Business Directory`,
    description: matched.description,
  };
}

export default async function BusinessCategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ category: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { category } = await params;
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q : "";
  const district = typeof sp.district === "string" ? sp.district : "";

  const categories = getBusinessCategoriesWithCounts();
  const matched = categories.find((c) => c.slug === category);
  if (!matched) notFound();

  const districts = getAllDistricts();
  const businesses = searchBusinesses({
    category,
    q: q || undefined,
    district: district || undefined,
  });

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F7FA]">
      <SiteHeader currentDistrictSlug={district} />
      <main className="flex-1">
        <BusinessDirectoryView
          title={`${matched.name} in Tamil Nadu`}
          description={matched.description}
          businesses={businesses}
          categories={categories}
          districts={districts}
          activeCategory={category}
          activeDistrict={district}
          query={q}
          actionPath={`/businesses/${category}/`}
        />
      </main>
      <SiteFooter />
    </div>
  );
}
