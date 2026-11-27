import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Search, ShieldCheck } from "lucide-react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { DealerCard } from "@/components/cards/DealerCard";
import { getAllDistricts, getBrandsWithModels, searchDealers } from "@/db/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Vehicle Dealers in Tamil Nadu — Cars, Bikes, EV, Commercial & Tractors",
  description:
    "Browse verified and approved car dealers, bike showrooms, EV hubs, commercial vehicle dealers, and tractor dealerships across Tamil Nadu.",
};

const DEALER_TYPES = [
  "New car dealers",
  "Used car dealers",
  "Bike dealers",
  "EV dealers",
  "Commercial vehicle dealers",
  "Tractor dealers",
  "Multi-brand dealers",
];

export default async function DealersDirectoryPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q : "";
  const district = typeof sp.district === "string" ? sp.district : "";
  const dealerType = typeof sp.type === "string" ? sp.type : "";
  const brand = typeof sp.brand === "string" ? sp.brand : "";
  const verifiedOnly = sp.verified === "1";

  const districts = getAllDistricts();
  const { brands } = getBrandsWithModels();
  const dealers = searchDealers({
    q: q || undefined,
    district: district || undefined,
    dealerType: dealerType || undefined,
    brand: brand || undefined,
    verifiedOnly,
  });

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F7FA]">
      <SiteHeader currentDistrictSlug={district} />

      <main className="flex-1">
        <section className="bg-[#0B2D6B] text-white py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <nav className="text-xs text-slate-300 flex items-center gap-1.5">
                <Link href="/" className="hover:text-white">Home</Link>
                <span>/</span>
                <span className="text-white font-semibold">Dealers</span>
              </nav>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-white font-heading">
                Automotive Dealers Across Tamil Nadu
              </h1>
              <p className="text-sm text-slate-200 max-w-2xl">
                Explore passenger car showrooms, bike dealers, EV studios, commercial fleet dealers, and tractor hubs.
              </p>
            </div>
            <Link
              href="/register/"
              className="inline-flex items-center px-4 py-2.5 rounded-md bg-[#FF6B00] hover:bg-[#E55D00] text-white text-sm font-semibold shrink-0"
            >
              Register Your Dealership
            </Link>
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
          <form method="GET" className="bg-white border border-[#E4E7EC] rounded-lg p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
            <div>
              <label className="block text-xs font-medium text-[#667085] mb-1">Search Dealer</label>
              <input
                type="text"
                name="q"
                defaultValue={q}
                placeholder="Showroom or brand..."
                className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#667085] mb-1">Dealer Type</label>
              <select name="type" defaultValue={dealerType} className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md bg-white">
                <option value="">All Dealer Types</option>
                {DEALER_TYPES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#667085] mb-1">Manufacturer</label>
              <select name="brand" defaultValue={brand} className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md bg-white">
                <option value="">All Manufacturers</option>
                {brands.map((b) => (
                  <option key={b.id} value={b.name}>{b.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#667085] mb-1">District</label>
              <select name="district" defaultValue={district} className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md bg-white">
                <option value="">All 38 Districts</option>
                {districts.map((d) => (
                  <option key={d.slug} value={d.slug}>{d.name}</option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-2">
              <label className="inline-flex items-center gap-1.5 text-xs font-medium text-[#172033] whitespace-nowrap">
                <input type="checkbox" name="verified" value="1" defaultChecked={verifiedOnly} className="rounded" />
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                Verified
              </label>
              <button
                type="submit"
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-md bg-[#0B2D6B] hover:bg-[#071E4A] text-white text-sm font-semibold cursor-pointer"
              >
                <Search className="w-4 h-4" />
                Filter
              </button>
            </div>
          </form>

          <p className="text-xs font-medium text-[#667085]">
            Showing {dealers.length} approved {dealers.length === 1 ? "dealer" : "dealers"}
          </p>

          {dealers.length === 0 ? (
            <div className="bg-white border border-[#E4E7EC] rounded-lg p-12 text-center space-y-2">
              <p className="text-base font-bold text-[#0B2D6B]">No dealers match your current filters</p>
              <Link href="/dealers/" className="inline-block text-sm font-semibold text-[#00A3FF] underline">
                View all dealers
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {dealers.map((d) => (
                <DealerCard key={d.id} dealer={d} />
              ))}
            </div>
          )}
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
