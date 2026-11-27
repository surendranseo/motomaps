import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, MapPin, PlusCircle, Camera } from "lucide-react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import {
  getAllDistricts,
  getBrandsWithModels,
  getBusinessCategoriesWithCounts,
  getCategoriesWithCounts,
  getDistrictBySlug,
  getLocalitiesByDistrictSlugOrAll,
  searchBusinesses,
  searchDealers,
  searchVehicles,
} from "@/db/queries";
import { HeroSearchWidget } from "@/components/search/HeroSearchWidget";
import { VehicleCard } from "@/components/cards/VehicleCard";
import { DealerCard } from "@/components/cards/DealerCard";
import { BusinessCard } from "@/components/cards/BusinessCard";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/db";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const district = getDistrictBySlug(slug);
  if (!district) return { title: "District Not Found" };

  return {
    title: `Find Vehicles in ${district.name} (${district.tamilName})`,
    description: `Explore cars, bikes, commercial vehicles, dealers, and automotive businesses across ${district.name}, Tamil Nadu.`,
    alternates: { canonical: `https://motormap.in/districts/${district.slug}/` },
  };
}

export default async function DistrictDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const district = getDistrictBySlug(slug);
  if (!district) notFound();

  const user = await getCurrentUser();
  const allDistricts = getAllDistricts();
  const localities = getLocalitiesByDistrictSlugOrAll();
  const categories = getCategoriesWithCounts();
  const { brands, models } = getBrandsWithModels();
  const businessCategories = getBusinessCategoriesWithCounts();

  const districtVehicles = searchVehicles({ district: district.slug, limit: 12 }).items;
  const districtDealers = searchDealers({ district: district.slug });
  const districtBusinesses = searchBusinesses({ district: district.slug });

  let savedIds = new Set<number>();
  if (user) {
    const rows = getDb().prepare("SELECT vehicle_id FROM saved_vehicles WHERE user_id = ?").all(user.id) as {
      vehicle_id: number;
    }[];
    savedIds = new Set(rows.map((r) => r.vehicle_id));
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F7FA]">
      <SiteHeader currentDistrictSlug={district.slug} />

      <main className="flex-1">
        {/* 1. Landmark Hero Image (16:9 / wide hero) */}
        <section className="relative bg-[#0B2D6B] text-white overflow-hidden">
          <div className="absolute inset-0">
            <img
              src={district.imagePath}
              alt={district.imageAlt}
              className="w-full h-full object-cover opacity-40"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B2D6B] via-[#0B2D6B]/75 to-[#0B2D6B]/50" />
          </div>

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-6">
            {/* 3. Location Breadcrumb */}
            <nav className="text-xs text-slate-300 flex flex-wrap items-center gap-2">
              <Link href="/" className="hover:text-white">Home</Link>
              <span>/</span>
              <Link href="/districts/" className="hover:text-white">Tamil Nadu Districts</Link>
              <span>/</span>
              <span className="text-white font-semibold">{district.name}</span>
            </nav>

            {/* 2. District Name & Tamil Name + 4. Description */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div className="max-w-3xl space-y-3">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="px-2.5 py-1 rounded bg-[#FF6B00] text-white text-xs font-semibold">
                    {district.region} Tamil Nadu
                  </span>
                  <span className="text-base font-bold text-orange-200">{district.tamilName}</span>
                </div>
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white font-heading">
                  Find Vehicles in {district.name}
                </h1>
                <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
                  Explore cars, bikes, commercial vehicles and local automotive businesses across {district.name}.{" "}
                  {district.description}
                </p>
              </div>

              <div className="flex flex-wrap gap-4 bg-white/10 border border-white/20 rounded-lg px-5 py-3.5 text-sm shrink-0">
                <div>
                  <p className="text-xs text-slate-300">Active Vehicles</p>
                  <p className="text-xl font-extrabold text-white tabular-nums">{district.activeVehiclesCount}</p>
                </div>
                <div className="border-l border-white/20 pl-4">
                  <p className="text-xs text-slate-300">Approved Dealers</p>
                  <p className="text-xl font-extrabold text-white tabular-nums">{district.dealersCount}</p>
                </div>
                <div className="border-l border-white/20 pl-4">
                  <p className="text-xs text-slate-300">Businesses</p>
                  <p className="text-xl font-extrabold text-white tabular-nums">{district.businessesCount}</p>
                </div>
              </div>
            </div>

            {/* Attribution line */}
            <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-300">
              <Camera className="w-3.5 h-3.5 text-[#FF6B00]" />
              <span>Landmark: {district.landmarkName}</span>
              {district.photographerCredit && <span>· Credit: {district.photographerCredit}</span>}
              {district.licenseInfo && <span>({district.licenseInfo})</span>}
            </div>

            {/* 5. Vehicle Search Widget */}
            <div className="text-[#172033]">
              <HeroSearchWidget
                categories={categories}
                brands={brands}
                models={models}
                districts={allDistricts}
                localities={localities}
                businessCategories={businessCategories}
                defaultDistrictSlug={district.slug}
              />
            </div>
          </div>
        </section>

        {/* 6. Vehicle Categories in District */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <h2 className="text-xl font-extrabold text-[#0B2D6B] mb-4 font-heading">
            Browse Categories in {district.name}
          </h2>
          <div className="flex flex-wrap gap-2.5">
            {categories.map((c) => (
              <Link
                key={c.id}
                href={`/vehicles/${c.slug}/?district=${district.slug}`}
                className="px-3.5 py-2 rounded-md bg-white border border-[#E4E7EC] hover:border-[#0B2D6B] text-xs font-semibold text-[#0B2D6B] transition-colors"
              >
                {c.name} in {district.name}
              </Link>
            ))}
          </div>
        </section>

        {/* 7. Available Vehicles */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-extrabold text-[#0B2D6B] font-heading">
                Available Vehicles in {district.name}
              </h2>
              <p className="text-xs text-[#667085] mt-0.5">
                {districtVehicles.length} active {districtVehicles.length === 1 ? "listing" : "listings"} found
              </p>
            </div>
            <Link
              href={`/vehicles/?district=${district.slug}`}
              className="text-sm font-semibold text-[#00A3FF] hover:text-[#0B2D6B] inline-flex items-center gap-1"
            >
              Filter all in {district.name} <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {districtVehicles.length === 0 ? (
            <div className="bg-white border border-[#E4E7EC] rounded-lg p-10 text-center space-y-3">
              <h3 className="text-lg font-bold text-[#0B2D6B] font-heading">
                No active vehicles listed in {district.name} yet
              </h3>
              <p className="text-sm text-[#667085] max-w-md mx-auto">
                Be the first individual seller or dealership to post a car, bike, tractor, or commercial vehicle in {district.name}.
              </p>
              <Link
                href="/sell/"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#FF6B00] hover:bg-[#E55D00] text-white text-sm font-semibold transition-colors"
              >
                <PlusCircle className="w-4 h-4" />
                Submit the First Listing in {district.name}
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {districtVehicles.map((v) => (
                <VehicleCard key={v.id} vehicle={v} initialSaved={savedIds.has(v.id)} />
              ))}
            </div>
          )}
        </section>

        {/* 8. Featured Local Dealers & 9. Automotive Businesses */}
        <section className="bg-white border-y border-[#E4E7EC] py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            <div>
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-2xl font-extrabold text-[#0B2D6B] font-heading">
                  Dealers in {district.name}
                </h2>
                <Link href={`/dealers/?district=${district.slug}`} className="text-sm font-semibold text-[#00A3FF]">
                  All dealers →
                </Link>
              </div>
              {districtDealers.length === 0 ? (
                <div className="p-6 rounded-lg bg-[#F5F7FA] border border-[#E4E7EC] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <p className="text-sm text-[#667085]">
                    Are you an automotive dealership in {district.name}? List your showroom inventory on MotorMap.
                  </p>
                  <Link
                    href="/register/"
                    className="px-4 py-2 rounded-md bg-[#0B2D6B] text-white text-xs font-semibold shrink-0"
                  >
                    Register Dealership
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {districtDealers.map((dl) => (
                    <DealerCard key={dl.id} dealer={dl} />
                  ))}
                </div>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-2xl font-extrabold text-[#0B2D6B] font-heading">
                  Automotive Businesses in {district.name}
                </h2>
                <Link href={`/businesses-in/${district.slug}/`} className="text-sm font-semibold text-[#00A3FF]">
                  View business directory →
                </Link>
              </div>
              {districtBusinesses.length === 0 ? (
                <div className="p-6 rounded-lg bg-[#F5F7FA] border border-[#E4E7EC] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <p className="text-sm text-[#667085]">
                    Own a service centre, garage, rental fleet, or tyre shop in {district.name}? Add your business profile.
                  </p>
                  <Link
                    href="/register-business/"
                    className="px-4 py-2 rounded-md bg-[#FF6B00] text-white text-xs font-semibold shrink-0"
                  >
                    Register Business
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {districtBusinesses.map((b) => (
                    <BusinessCard key={b.id} business={b} />
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* 10. Localities & Towns + 11. Nearby Districts */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
          <div className="bg-white border border-[#E4E7EC] rounded-lg p-6">
            <h2 className="text-xl font-extrabold text-[#0B2D6B] mb-2 font-heading">
              Localities &amp; Towns in {district.name}
            </h2>
            <p className="text-xs text-[#667085] mb-4">
              Browse vehicles by city, town, or neighbourhood within {district.name} district.
            </p>
            <div className="flex flex-wrap gap-2">
              {district.localities.map((loc: any) => (
                <Link
                  key={loc.id}
                  href={`/vehicles/?district=${district.slug}&locality=${loc.slug}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#F5F7FA] hover:bg-[#0B2D6B] text-xs font-medium text-[#172033] hover:text-white border border-[#E4E7EC] transition-colors"
                >
                  <MapPin className="w-3 h-3 text-[#FF6B00]" />
                  {loc.name}
                </Link>
              ))}
            </div>
          </div>

          {district.nearby.length > 0 && (
            <div>
              <h2 className="text-xl font-extrabold text-[#0B2D6B] mb-4 font-heading">
                Nearby Tamil Nadu Districts
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {district.nearby.map((nb: any) => (
                  <Link
                    key={nb.slug}
                    href={`/districts/${nb.slug}/`}
                    className="group bg-white border border-[#E4E7EC] hover:border-[#0B2D6B] rounded-lg overflow-hidden flex items-center gap-3 p-3 transition-colors"
                  >
                    <img
                      src={nb.file_path || `/districts/${nb.slug}-illustration.svg`}
                      alt={nb.name}
                      className="w-20 h-14 object-cover rounded shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#0B2D6B] group-hover:text-[#FF6B00] truncate">{nb.name}</p>
                      <p className="text-xs text-[#667085]">{nb.tamil_name}</p>
                      <p className="text-[11px] text-[#00A3FF] font-medium tabular-nums">
                        {nb.active_vehicles_count} active vehicles
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* 12. Sell Your Vehicle CTA */}
          <div className="bg-[#0B2D6B] text-white rounded-lg p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-extrabold text-white font-heading">
                Sell Your Vehicle in {district.name}
              </h2>
              <p className="text-sm text-slate-300 mt-1">
                Reach verified local buyers across {district.name} and surrounding districts.
              </p>
            </div>
            <Link
              href="/sell/"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-md bg-[#FF6B00] hover:bg-[#E55D00] text-white text-sm font-semibold transition-colors shrink-0"
            >
              List Your Vehicle
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
