import React from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import type { BusinessCardData, MainCitySummary } from "@/db/queries";
import { BusinessCard } from "@/components/cards/BusinessCard";

export function BusinessDirectoryView({
  title,
  description,
  businesses,
  categories,
  districts,
  mainCities = [],
  activeCategory = "",
  activeDistrict = "",
  query = "",
  actionPath = "/businesses/",
}: {
  title: string;
  description: string;
  businesses: BusinessCardData[];
  categories: { id: number; name: string; slug: string; activeCount: number }[];
  districts: { id: number; name: string; slug: string }[];
  mainCities?: MainCitySummary[];
  activeCategory?: string;
  activeDistrict?: string;
  query?: string;
  actionPath?: string;
}) {
  return (
    <div className="space-y-8">
      <section className="bg-[#0B2D6B] text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2">
            <nav className="text-xs text-slate-300 flex items-center gap-1.5">
              <Link href="/" className="hover:text-white">Home</Link>
              <span>/</span>
              <Link href="/businesses/" className="hover:text-white">Automotive Businesses</Link>
              {activeCategory && (
                <>
                  <span>/</span>
                  <span className="text-white capitalize">{activeCategory.replace(/-/g, " ")}</span>
                </>
              )}
              {activeDistrict && (
                <>
                  <span>/</span>
                  <span className="text-white capitalize">{activeDistrict.replace(/-/g, " ")}</span>
                </>
              )}
            </nav>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white font-heading">{title}</h1>
            <p className="text-sm text-slate-200 max-w-2xl">{description}</p>
          </div>
          <Link
            href="/register-business/"
            className="inline-flex items-center px-5 py-2.5 rounded-md bg-[#FF6B00] hover:bg-[#E55D00] text-white text-sm font-semibold shrink-0"
          >
            Register Your Business
          </Link>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 space-y-6">
        <form method="GET" action={actionPath} className="bg-white border border-[#E4E7EC] rounded-lg p-4 grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-[#667085] mb-1">Search Service or Business</label>
            <input
              type="text"
              name="q"
              defaultValue={query}
              placeholder="e.g. Ceramic coating, bike service, flatbed towing..."
              className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#667085] mb-1">District</label>
            <select name="district" defaultValue={activeDistrict} className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md bg-white">
              <option value="">All 38 Districts</option>
              {districts.map((d) => (
                <option key={d.slug} value={d.slug}>{d.name}</option>
              ))}
            </select>
          </div>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 py-2 px-4 rounded-md bg-[#0B2D6B] hover:bg-[#071E4A] text-white text-sm font-semibold cursor-pointer"
          >
            <Search className="w-4 h-4" />
            Search Directory
          </button>
        </form>

        {/* Category Pills */}
        <div className="flex flex-wrap gap-1.5 sm:gap-2">
          <Link
            href="/businesses/"
            className={`px-2.5 sm:px-3.5 py-1.5 rounded-md text-[11px] sm:text-xs font-semibold whitespace-nowrap border ${
              !activeCategory ? "bg-[#0B2D6B] text-white border-[#0B2D6B]" : "bg-white text-[#172033] border-[#E4E7EC]"
            }`}
          >
            All Categories
          </Link>
          {categories.map((c) => (
            <Link
              key={c.id}
              href={`/businesses/${c.slug}/`}
              className={`px-2.5 sm:px-3.5 py-1.5 rounded-md text-[11px] sm:text-xs font-semibold whitespace-nowrap border ${
                activeCategory === c.slug
                  ? "bg-[#0B2D6B] text-white border-[#0B2D6B]"
                  : "bg-white text-[#172033] border-[#E4E7EC] hover:border-[#0B2D6B]"
              }`}
            >
              {c.name} ({c.activeCount})
            </Link>
          ))}
        </div>

        {mainCities.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-[#0B2D6B] font-heading">Browse Services by Main Tamil Nadu City</h2>
              <Link href="/districts/" className="text-xs font-semibold text-[#00A3FF] hover:text-[#0B2D6B]">
                All 38 Districts →
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
              {mainCities.map((city) => (
                <Link
                  key={city.slug}
                  href={`/businesses-in/${city.districtSlug}/`}
                  className="group bg-white border border-[#E4E7EC] hover:border-[#FF6B00] rounded-lg overflow-hidden transition-all"
                >
                  <div className="aspect-video bg-[#EEF3FA] overflow-hidden">
                    <img
                      src={city.imagePath}
                      alt={city.imageAlt}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      loading="lazy"
                    />
                  </div>
                  <div className="p-2">
                    <p className="text-xs font-bold text-[#0B2D6B] truncate">{city.name.replace(" (Udhagamandalam)", "")}</p>
                    <p className="text-[10px] text-[#FF6B00] font-semibold truncate">{city.tamilName}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        <p className="text-xs font-medium text-[#667085]">
          Showing {businesses.length} approved automotive {businesses.length === 1 ? "business" : "businesses"}
        </p>

        {businesses.length === 0 ? (
          <div className="bg-white border border-[#E4E7EC] rounded-lg p-12 text-center space-y-3">
            <p className="text-base font-bold text-[#0B2D6B]">No businesses found in this view yet</p>
            <p className="text-sm text-[#667085]">
              Do you operate an automotive service business here? Add your profile for free.
            </p>
            <Link
              href="/register-business/"
              className="inline-block px-5 py-2.5 rounded-md bg-[#FF6B00] text-white text-sm font-semibold"
            >
              Register Your Business
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {businesses.map((b) => (
              <BusinessCard key={b.id} business={b} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
