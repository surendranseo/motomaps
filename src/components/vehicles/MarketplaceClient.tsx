"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { SlidersHorizontal, X, Bookmark, Check } from "lucide-react";
import type { VehicleCardData } from "@/db/queries";
import { VehicleCard } from "@/components/cards/VehicleCard";

interface MarketplaceClientProps {
  title: string;
  description: string;
  activeCategorySlug: string;
  items: VehicleCardData[];
  total: number;
  page: number;
  totalPages: number;
  savedIds: number[];
  initialFilters: Record<string, string>;
  categories: { id: number; name: string; slug: string; activeCount: number }[];
  brands: { id: number; name: string; slug: string; segment: string }[];
  models: { id: number; brandId: number; name: string; slug: string }[];
  districts: { id: number; name: string; slug: string }[];
  localities: { id: number; districtSlug: string; name: string; slug: string }[];
  isLoggedIn: boolean;
}

export function MarketplaceClient({
  title,
  description,
  activeCategorySlug,
  items,
  total,
  page,
  totalPages,
  savedIds,
  initialFilters,
  categories,
  brands,
  models,
  districts,
  localities,
  isLoggedIn,
}: MarketplaceClientProps) {
  const router = useRouter();
  const [filters, setFilters] = useState<Record<string, string>>(initialFilters);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [searchSaved, setSearchSaved] = useState(false);

  const savedSet = useMemo(() => new Set(savedIds), [savedIds]);

  const isBikeCat = ["bikes", "scooters", "electric-bikes"].includes(activeCategorySlug);
  const isCommercialCat = ["commercial-vehicles", "trucks", "buses", "vans"].includes(activeCategorySlug);
  const isTractorCat = ["tractors", "agricultural-vehicles", "agricultural-equipment"].includes(activeCategorySlug);

  const filteredModels = useMemo(() => {
    if (!filters.brand) return models;
    const b = brands.find((x) => x.slug === filters.brand);
    return b ? models.filter((m) => m.brandId === b.id) : models;
  }, [filters.brand, brands, models]);

  const filteredLocalities = useMemo(() => {
    if (!filters.district) return [];
    return localities.filter((l) => l.districtSlug === filters.district);
  }, [filters.district, localities]);

  function applyFilters(nextFilters: Record<string, string>, nextCat?: string, nextPage?: number) {
    const cat = nextCat !== undefined ? nextCat : activeCategorySlug;
    const base = cat && cat !== "all" ? `/vehicles/${cat}/` : "/vehicles/";
    const params = new URLSearchParams();
    for (const [k, v] of Object.entries(nextFilters)) {
      if (v && k !== "category") params.set(k, v);
    }
    if (nextPage && nextPage > 1) params.set("page", String(nextPage));
    const qs = params.toString();
    router.push(qs ? `${base}?${qs}` : base);
  }

  function updateField(key: string, val: string) {
    const next = { ...filters, [key]: val };
    if (key === "brand") next.model = "";
    if (key === "district") next.locality = "";
    setFilters(next);
  }

  function removeFilterKey(key: string) {
    const next = { ...filters };
    delete next[key];
    setFilters(next);
    applyFilters(next);
  }

  function clearAll() {
    setFilters({});
    router.push(activeCategorySlug && activeCategorySlug !== "all" ? `/vehicles/${activeCategorySlug}/` : "/vehicles/");
  }

  async function saveCurrentSearch() {
    if (!isLoggedIn) {
      router.push("/login/");
      return;
    }
    const params = new URLSearchParams();
    if (activeCategorySlug && activeCategorySlug !== "all") params.set("category", activeCategorySlug);
    for (const [k, v] of Object.entries(filters)) {
      if (v) params.set(k, v);
    }
    const labelParts = [
      activeCategorySlug && activeCategorySlug !== "all" ? activeCategorySlug : "All Vehicles",
      filters.brand || "",
      filters.district || "",
    ].filter(Boolean);
    const res = await fetch("/api/saved-searches", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: labelParts.join(" · "),
        queryString: params.toString(),
      }),
    });
    if (res.ok) setSearchSaved(true);
  }

  const activeChips = Object.entries(filters).filter(([k, v]) => Boolean(v) && k !== "sort" && k !== "page");

  const FilterFormBody = (
    <div className="space-y-4">
      <div>
        <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">Category</label>
        <select
          value={activeCategorySlug || "all"}
          onChange={(e) => applyFilters(filters, e.target.value)}
          className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md bg-white"
        >
          <option value="all">All Categories</option>
          {categories.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name} ({c.activeCount})
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">District</label>
        <select
          value={filters.district || ""}
          onChange={(e) => updateField("district", e.target.value)}
          className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md bg-white"
        >
          <option value="">All 38 Tamil Nadu Districts</option>
          {districts.map((d) => (
            <option key={d.slug} value={d.slug}>
              {d.name}
            </option>
          ))}
        </select>
      </div>

      {filters.district && (
        <div>
          <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">Locality</label>
          <select
            value={filters.locality || ""}
            onChange={(e) => updateField("locality", e.target.value)}
            className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md bg-white"
          >
            <option value="">All Localities</option>
            {filteredLocalities.map((l) => (
              <option key={l.id} value={l.slug}>
                {l.name}
              </option>
            ))}
          </select>
        </div>
      )}

      <div>
        <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">
          {isTractorCat ? "Manufacturer" : "Brand"}
        </label>
        <select
          value={filters.brand || ""}
          onChange={(e) => updateField("brand", e.target.value)}
          className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md bg-white"
        >
          <option value="">All Brands</option>
          {brands.map((b) => (
            <option key={b.slug} value={b.slug}>
              {b.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">Model</label>
        <select
          value={filters.model || ""}
          onChange={(e) => updateField("model", e.target.value)}
          className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md bg-white"
        >
          <option value="">All Models</option>
          {filteredModels.map((m) => (
            <option key={m.id} value={m.name}>
              {m.name}
            </option>
          ))}
        </select>
      </div>

      {!isBikeCat && !isCommercialCat && !isTractorCat && (
        <div>
          <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">Variant</label>
          <input
            type="text"
            value={filters.variant || ""}
            onChange={(e) => updateField("variant", e.target.value)}
            placeholder="e.g. ZXI, SX, VX"
            className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md bg-white"
          />
        </div>
      )}

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">Min Price (₹)</label>
          <input
            type="number"
            value={filters.priceMin || ""}
            onChange={(e) => updateField("priceMin", e.target.value)}
            placeholder="50000"
            className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md bg-white"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">Max Price (₹)</label>
          <input
            type="number"
            value={filters.priceMax || ""}
            onChange={(e) => updateField("priceMax", e.target.value)}
            placeholder="2000000"
            className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md bg-white"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">Year From</label>
          <input
            type="number"
            value={filters.yearMin || ""}
            onChange={(e) => updateField("yearMin", e.target.value)}
            placeholder="2015"
            className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md bg-white"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">Year To</label>
          <input
            type="number"
            value={filters.yearMax || ""}
            onChange={(e) => updateField("yearMax", e.target.value)}
            placeholder="2026"
            className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md bg-white"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">Fuel Type</label>
        <select
          value={filters.fuel || ""}
          onChange={(e) => updateField("fuel", e.target.value)}
          className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md bg-white"
        >
          <option value="">Any Fuel</option>
          <option value="Petrol">Petrol</option>
          <option value="Diesel">Diesel</option>
          <option value="Electric">Electric</option>
          <option value="CNG">CNG</option>
          <option value="Hybrid">Hybrid</option>
        </select>
      </div>

      {!isBikeCat && !isTractorCat && (
        <div>
          <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">Transmission</label>
          <select
            value={filters.transmission || ""}
            onChange={(e) => updateField("transmission", e.target.value)}
            className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md bg-white"
          >
            <option value="">Any Transmission</option>
            <option value="Manual">Manual</option>
            <option value="Automatic">Automatic</option>
            <option value="CVT">CVT</option>
          </select>
        </div>
      )}

      {!isBikeCat && !isCommercialCat && !isTractorCat && (
        <div>
          <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">Body Type</label>
          <select
            value={filters.bodyType || ""}
            onChange={(e) => updateField("bodyType", e.target.value)}
            className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md bg-white"
          >
            <option value="">Any Body Type</option>
            <option value="Hatchback">Hatchback</option>
            <option value="Sedan">Sedan</option>
            <option value="SUV">SUV</option>
            <option value="Compact SUV">Compact SUV</option>
            <option value="MPV">MPV</option>
          </select>
        </div>
      )}

      {isBikeCat && (
        <div>
          <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">Min Engine CC</label>
          <select
            value={filters.engineCcMin || ""}
            onChange={(e) => updateField("engineCcMin", e.target.value)}
            className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md bg-white"
          >
            <option value="">Any Engine Capacity</option>
            <option value="100">100 cc+</option>
            <option value="150">150 cc+</option>
            <option value="250">250 cc+</option>
            <option value="350">350 cc+</option>
          </select>
        </div>
      )}

      {isCommercialCat && (
        <div>
          <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">Min Load Capacity (kg)</label>
          <input
            type="number"
            value={filters.loadCapacityMin || ""}
            onChange={(e) => updateField("loadCapacityMin", e.target.value)}
            placeholder="e.g. 1000"
            className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md bg-white"
          />
        </div>
      )}

      {isTractorCat && (
        <div>
          <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">Min Horsepower (HP)</label>
          <input
            type="number"
            value={filters.horsepowerMin || ""}
            onChange={(e) => updateField("horsepowerMin", e.target.value)}
            placeholder="e.g. 40"
            className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md bg-white"
          />
        </div>
      )}

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">Max KM Driven</label>
          <select
            value={filters.kmMax || ""}
            onChange={(e) => updateField("kmMax", e.target.value)}
            className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md bg-white"
          >
            <option value="">Any</option>
            <option value="10000">Up to 10,000 km</option>
            <option value="25000">Up to 25,000 km</option>
            <option value="50000">Up to 50,000 km</option>
            <option value="80000">Up to 80,000 km</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">Ownership</label>
          <select
            value={filters.ownership || ""}
            onChange={(e) => updateField("ownership", e.target.value)}
            className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md bg-white"
          >
            <option value="">Any Owner</option>
            <option value="1">1st Owner</option>
            <option value="2">2nd Owner</option>
            <option value="3">3rd Owner+</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">Condition</label>
          <select
            value={filters.condition || ""}
            onChange={(e) => updateField("condition", e.target.value)}
            className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md bg-white"
          >
            <option value="">New &amp; Used</option>
            <option value="used">Used</option>
            <option value="new">New</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">Seller Type</label>
          <select
            value={filters.sellerType || ""}
            onChange={(e) => updateField("sellerType", e.target.value)}
            className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md bg-white"
          >
            <option value="">All Sellers</option>
            <option value="individual">Individual</option>
            <option value="dealer">Dealer</option>
          </select>
        </div>
      </div>

      <div className="pt-2 flex gap-2">
        <button
          type="button"
          onClick={() => {
            applyFilters(filters);
            setMobileFiltersOpen(false);
          }}
          className="flex-1 py-2.5 px-4 rounded-md bg-[#FF6B00] hover:bg-[#E55D00] text-white text-sm font-semibold cursor-pointer"
        >
          Apply Filters
        </button>
        <button
          type="button"
          onClick={clearAll}
          className="py-2.5 px-3 rounded-md border border-[#E4E7EC] text-xs font-semibold text-[#667085] hover:text-[#0B2D6B] cursor-pointer"
        >
          Clear
        </button>
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header Banner */}
      <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <nav className="text-xs text-[#667085] mb-2 flex items-center gap-1.5">
            <Link href="/" className="hover:text-[#0B2D6B]">Home</Link>
            <span>/</span>
            <Link href="/vehicles/" className="hover:text-[#0B2D6B]">Vehicles</Link>
            {activeCategorySlug && activeCategorySlug !== "all" && (
              <>
                <span>/</span>
                <span className="text-[#0B2D6B] font-semibold capitalize">
                  {activeCategorySlug.replace(/-/g, " ")}
                </span>
              </>
            )}
          </nav>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0B2D6B] font-heading">{title}</h1>
          <p className="text-sm text-[#667085] mt-1">{description}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={saveCurrentSearch}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-[#E4E7EC] hover:border-[#0B2D6B] text-xs font-semibold text-[#0B2D6B] bg-[#F5F7FA] cursor-pointer"
          >
            {searchSaved ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Bookmark className="w-3.5 h-3.5" />}
            {searchSaved ? "Search Saved" : "Save Search"}
          </button>
          <Link
            href="/sell/"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#FF6B00] hover:bg-[#E55D00] text-white text-xs font-semibold"
          >
            + List Your Vehicle
          </Link>
        </div>
      </div>

      {/* Category Quick Strip */}
      <div className="flex flex-wrap gap-1.5 sm:gap-2">
        <Link
          href="/vehicles/"
          className={`px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-md text-[11px] sm:text-xs font-semibold whitespace-nowrap border transition-colors ${
            activeCategorySlug === "all"
              ? "bg-[#0B2D6B] text-white border-[#0B2D6B]"
              : "bg-white text-[#172033] border-[#E4E7EC] hover:border-[#0B2D6B]"
          }`}
        >
          All Vehicles
        </Link>
        {categories.map((c) => (
          <Link
            key={c.slug}
            href={`/vehicles/${c.slug}/`}
            className={`px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-md text-[11px] sm:text-xs font-semibold whitespace-nowrap border transition-colors ${
              activeCategorySlug === c.slug
                ? "bg-[#0B2D6B] text-white border-[#0B2D6B]"
                : "bg-white text-[#172033] border-[#E4E7EC] hover:border-[#0B2D6B]"
            }`}
          >
            {c.name} ({c.activeCount})
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block bg-white border border-[#E4E7EC] rounded-lg p-5 sticky top-20">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#E4E7EC]">
            <h2 className="text-sm font-bold text-[#0B2D6B] flex items-center gap-1.5 font-heading">
              <SlidersHorizontal className="w-4 h-4 text-[#FF6B00]" />
              Refine Search
            </h2>
            {activeChips.length > 0 && (
              <button type="button" onClick={clearAll} className="text-xs text-[#00A3FF] font-semibold cursor-pointer">
                Clear all
              </button>
            )}
          </div>
          {FilterFormBody}
        </aside>

        {/* Results Column */}
        <div className="lg:col-span-3 space-y-4">
          {/* Toolbar: Count + Sort + Mobile Filter Button */}
          <div className="bg-white border border-[#E4E7EC] rounded-lg p-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen((o) => !o)}
                className="lg:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#E4E7EC] text-xs font-semibold text-[#0B2D6B]"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                Filters
              </button>
              <p className="text-sm font-semibold text-[#0B2D6B] tabular-nums">
                {total} {total === 1 ? "vehicle" : "vehicles"} found
              </p>
            </div>

            <div className="flex items-center gap-2">
              <label className="text-xs text-[#667085]">Sort by:</label>
              <select
                value={filters.sort || "relevance"}
                onChange={(e) => {
                  const next = { ...filters, sort: e.target.value };
                  setFilters(next);
                  applyFilters(next);
                }}
                className="px-3 py-1.5 text-xs font-semibold border border-[#E4E7EC] rounded-md bg-white text-[#0B2D6B]"
              >
                <option value="relevance">Relevance</option>
                <option value="newest">Newest First</option>
                <option value="price_asc">Lowest Price</option>
                <option value="price_desc">Highest Price</option>
              </select>
            </div>
          </div>

          {/* Mobile Filters Drawer */}
          {mobileFiltersOpen && (
            <div className="lg:hidden bg-white border border-[#E4E7EC] rounded-lg p-4">
              {FilterFormBody}
            </div>
          )}

          {/* Active Filter Pills */}
          {activeChips.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              {activeChips.map(([k, v]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => removeFilterKey(k)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#0B2D6B]/10 text-[#0B2D6B] text-xs font-medium hover:bg-[#0B2D6B]/20 cursor-pointer"
                >
                  <span className="capitalize">{k}:</span>
                  <span className="font-semibold">{v}</span>
                  <X className="w-3 h-3" />
                </button>
              ))}
              <button
                type="button"
                onClick={clearAll}
                className="text-xs font-semibold text-[#FF6B00] hover:underline ml-1 cursor-pointer"
              >
                Clear all
              </button>
            </div>
          )}

          {/* Vehicle Grid */}
          {items.length === 0 ? (
            <div className="bg-white border border-[#E4E7EC] rounded-lg p-12 text-center space-y-3">
              <h3 className="text-lg font-bold text-[#0B2D6B] font-heading">No matching vehicles found</h3>
              <p className="text-sm text-[#667085] max-w-md mx-auto">
                Try broadening your price range, clearing selected filters, or exploring adjacent districts in Tamil Nadu.
              </p>
              <button
                type="button"
                onClick={clearAll}
                className="px-4 py-2 rounded-md bg-[#0B2D6B] text-white text-xs font-semibold cursor-pointer"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {items.map((v) => (
                <VehicleCard key={v.id} vehicle={v} initialSaved={savedSet.has(v.id)} />
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-4">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => applyFilters(filters, undefined, p)}
                  className={`px-3.5 py-1.5 rounded-md text-xs font-semibold border cursor-pointer ${
                    p === page
                      ? "bg-[#0B2D6B] text-white border-[#0B2D6B]"
                      : "bg-white text-[#172033] border-[#E4E7EC] hover:border-[#0B2D6B]"
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
