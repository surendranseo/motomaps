"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Car, Building2, Wrench } from "lucide-react";

interface HeroSearchWidgetProps {
  categories: { id: number; name: string; slug: string }[];
  brands: { id: number; name: string; slug: string }[];
  models: { id: number; brandId: number; name: string; slug: string }[];
  districts: { id: number; name: string; slug: string }[];
  localities: { id: number; districtSlug: string; name: string; slug: string }[];
  businessCategories: { id: number; name: string; slug: string }[];
  defaultDistrictSlug?: string;
}

export function HeroSearchWidget({
  categories,
  brands,
  models,
  districts,
  localities,
  businessCategories,
  defaultDistrictSlug = "",
}: HeroSearchWidgetProps) {
  const router = useRouter();
  const [mode, setMode] = useState<"vehicles" | "dealers" | "services">("vehicles");

  // Vehicle search state
  const [category, setCategory] = useState("");
  const [brand, setBrand] = useState("");
  const [model, setModel] = useState("");
  const [district, setDistrict] = useState(defaultDistrictSlug);
  const [locality, setLocality] = useState("");
  const [priceMin, setPriceMin] = useState("");
  const [priceMax, setPriceMax] = useState("");

  // Dealer search state
  const [dealerType, setDealerType] = useState("");
  const [dealerBrand, setDealerBrand] = useState("");
  const [dealerDistrict, setDealerDistrict] = useState(defaultDistrictSlug);
  const [dealerQuery, setDealerQuery] = useState("");

  // Services search state
  const [serviceCat, setServiceCat] = useState("");
  const [serviceDistrict, setServiceDistrict] = useState(defaultDistrictSlug);
  const [serviceQuery, setServiceQuery] = useState("");

  const filteredModels = useMemo(() => {
    if (!brand) return models;
    const b = brands.find((x) => x.slug === brand);
    return b ? models.filter((m) => m.brandId === b.id) : models;
  }, [brand, brands, models]);

  const filteredLocalities = useMemo(() => {
    if (!district) return [];
    return localities.filter((l) => l.districtSlug === district);
  }, [district, localities]);

  function submitVehicleSearch(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (brand) params.set("brand", brand);
    if (model) params.set("model", model);
    if (district) params.set("district", district);
    if (locality) params.set("locality", locality);
    if (priceMin) params.set("priceMin", priceMin);
    if (priceMax) params.set("priceMax", priceMax);
    const base = category ? `/vehicles/${category}/` : "/vehicles/";
    const qs = params.toString();
    router.push(qs ? `${base}?${qs}` : base);
  }

  function submitDealerSearch(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (dealerType) params.set("type", dealerType);
    if (dealerBrand) params.set("brand", dealerBrand);
    if (dealerDistrict) params.set("district", dealerDistrict);
    if (dealerQuery) params.set("q", dealerQuery);
    const qs = params.toString();
    router.push(qs ? `/dealers/?${qs}` : "/dealers/");
  }

  function submitServiceSearch(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (serviceDistrict) params.set("district", serviceDistrict);
    if (serviceQuery) params.set("q", serviceQuery);
    const base = serviceCat ? `/businesses/${serviceCat}/` : "/businesses/";
    const qs = params.toString();
    router.push(qs ? `${base}?${qs}` : base);
  }

  return (
    <div className="bg-white border border-[#E4E7EC] rounded-lg shadow-lg overflow-hidden">
      {/* 3 Search Mode Tabs */}
      <div role="tablist" aria-label="Search Modes" className="grid grid-cols-3 border-b border-[#E4E7EC] bg-[#F5F7FA]">
        <button
          type="button"
          role="tab"
          aria-selected={mode === "vehicles"}
          onClick={() => setMode("vehicles")}
          className={`flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 py-2.5 sm:py-3.5 px-1.5 sm:px-3 text-xs sm:text-sm font-semibold transition-colors border-b-2 cursor-pointer text-center leading-tight ${
            mode === "vehicles"
              ? "bg-white text-[#0B2D6B] border-[#FF6B00]"
              : "text-[#667085] border-transparent hover:text-[#0B2D6B]"
          }`}
        >
          <Car className="w-4 h-4 shrink-0" />
          <span>Buy Vehicles</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "dealers"}
          onClick={() => setMode("dealers")}
          className={`flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 py-2.5 sm:py-3.5 px-1.5 sm:px-3 text-xs sm:text-sm font-semibold transition-colors border-b-2 cursor-pointer text-center leading-tight ${
            mode === "dealers"
              ? "bg-white text-[#0B2D6B] border-[#FF6B00]"
              : "text-[#667085] border-transparent hover:text-[#0B2D6B]"
          }`}
        >
          <Building2 className="w-4 h-4 shrink-0" />
          <span>Find Dealers</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "services"}
          onClick={() => setMode("services")}
          className={`flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 py-2.5 sm:py-3.5 px-1.5 sm:px-3 text-xs sm:text-sm font-semibold transition-colors border-b-2 cursor-pointer text-center leading-tight ${
            mode === "services"
              ? "bg-white text-[#0B2D6B] border-[#FF6B00]"
              : "text-[#667085] border-transparent hover:text-[#0B2D6B]"
          }`}
        >
          <Wrench className="w-4 h-4 shrink-0" />
          <span>Find Services</span>
        </button>
      </div>

      {/* Mode 1: Buy Vehicles */}
      {mode === "vehicles" && (
        <form key="form-vehicles" onSubmit={submitVehicleSearch} className="p-4 sm:p-5 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#667085] mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-[#E4E7EC] rounded-md focus:outline-none focus:border-[#00A3FF]"
              >
                <option value="">All Categories</option>
                {categories.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#667085] mb-1">Brand</label>
              <select
                value={brand}
                onChange={(e) => {
                  setBrand(e.target.value);
                  setModel("");
                }}
                className="w-full px-3 py-2 text-sm bg-white border border-[#E4E7EC] rounded-md focus:outline-none focus:border-[#00A3FF]"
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
              <label className="block text-xs font-medium text-[#667085] mb-1">Model</label>
              <select
                value={model}
                onChange={(e) => setModel(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-[#E4E7EC] rounded-md focus:outline-none focus:border-[#00A3FF]"
              >
                <option value="">Any Model</option>
                {filteredModels.map((m) => (
                  <option key={m.id} value={m.name}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#667085] mb-1">District</label>
              <select
                value={district}
                onChange={(e) => {
                  setDistrict(e.target.value);
                  setLocality("");
                }}
                className="w-full px-3 py-2 text-sm bg-white border border-[#E4E7EC] rounded-md focus:outline-none focus:border-[#00A3FF]"
              >
                <option value="">All 38 Tamil Nadu Districts</option>
                {districts.map((d) => (
                  <option key={d.slug} value={d.slug}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
            <div>
              <label className="block text-xs font-medium text-[#667085] mb-1">Locality</label>
              <select
                value={locality}
                onChange={(e) => setLocality(e.target.value)}
                disabled={!district}
                className="w-full px-3 py-2 text-sm bg-white border border-[#E4E7EC] rounded-md focus:outline-none focus:border-[#00A3FF] disabled:bg-[#F5F7FA] disabled:text-[#667085]"
              >
                <option value="">{district ? "All Localities" : "Select district first"}</option>
                {filteredLocalities.map((l) => (
                  <option key={l.id} value={l.slug}>
                    {l.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#667085] mb-1">Min Price (₹)</label>
              <select
                value={priceMin}
                onChange={(e) => setPriceMin(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-[#E4E7EC] rounded-md focus:outline-none focus:border-[#00A3FF]"
              >
                <option value="">No Minimum</option>
                <option value="50000">₹50,000</option>
                <option value="100000">₹1 Lakh</option>
                <option value="300000">₹3 Lakh</option>
                <option value="500000">₹5 Lakh</option>
                <option value="1000000">₹10 Lakh</option>
                <option value="1500000">₹15 Lakh</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#667085] mb-1">Max Price (₹)</label>
              <select
                value={priceMax}
                onChange={(e) => setPriceMax(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-[#E4E7EC] rounded-md focus:outline-none focus:border-[#00A3FF]"
              >
                <option value="">No Maximum</option>
                <option value="150000">₹1.5 Lakh</option>
                <option value="300000">₹3 Lakh</option>
                <option value="600000">₹6 Lakh</option>
                <option value="1000000">₹10 Lakh</option>
                <option value="1500000">₹15 Lakh</option>
                <option value="2500000">₹25 Lakh</option>
                <option value="5000000">₹50 Lakh+</option>
              </select>
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-5 rounded-md bg-[#FF6B00] hover:bg-[#E55D00] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              <Search className="w-4 h-4" />
              Search Vehicles
            </button>
          </div>
        </form>
      )}

      {/* Mode 2: Find Dealers */}
      {mode === "dealers" && (
        <form key="form-dealers" onSubmit={submitDealerSearch} className="p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
          <div>
            <label className="block text-xs font-medium text-[#667085] mb-1">Dealer Type</label>
            <select
              value={dealerType}
              onChange={(e) => setDealerType(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-white border border-[#E4E7EC] rounded-md"
            >
              <option value="">All Dealer Types</option>
              <option value="New car dealers">New car dealers</option>
              <option value="Used car dealers">Used car dealers</option>
              <option value="Bike dealers">Bike dealers</option>
              <option value="EV dealers">EV dealers</option>
              <option value="Commercial vehicle dealers">Commercial vehicle dealers</option>
              <option value="Tractor dealers">Tractor dealers</option>
              <option value="Multi-brand dealers">Multi-brand dealers</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#667085] mb-1">Brand</label>
            <select
              value={dealerBrand}
              onChange={(e) => setDealerBrand(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-white border border-[#E4E7EC] rounded-md"
            >
              <option value="">Any Brand</option>
              {brands.map((b) => (
                <option key={b.slug} value={b.name}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#667085] mb-1">District</label>
            <select
              value={dealerDistrict}
              onChange={(e) => setDealerDistrict(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-white border border-[#E4E7EC] rounded-md"
            >
              <option value="">All Tamil Nadu</option>
              {districts.map((d) => (
                <option key={d.slug} value={d.slug}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#667085] mb-1">Showroom Name</label>
            <input
              type="text"
              value={dealerQuery}
              onChange={(e) => setDealerQuery(e.target.value)}
              placeholder="e.g. Kovai Motors"
              className="w-full px-3 py-2 text-sm bg-white border border-[#E4E7EC] rounded-md"
            />
          </div>
          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-5 rounded-md bg-[#FF6B00] hover:bg-[#E55D00] text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            <Search className="w-4 h-4" />
            Find Dealers
          </button>
        </form>
      )}

      {/* Mode 3: Find Services */}
      {mode === "services" && (
        <form key="form-services" onSubmit={submitServiceSearch} className="p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
          <div>
            <label className="block text-xs font-medium text-[#667085] mb-1">Business Category</label>
            <select
              value={serviceCat}
              onChange={(e) => setServiceCat(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-white border border-[#E4E7EC] rounded-md"
            >
              <option value="">All Automotive Services</option>
              {businessCategories.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#667085] mb-1">District</label>
            <select
              value={serviceDistrict}
              onChange={(e) => setServiceDistrict(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-white border border-[#E4E7EC] rounded-md"
            >
              <option value="">All Tamil Nadu</option>
              {districts.map((d) => (
                <option key={d.slug} value={d.slug}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#667085] mb-1">Keyword</label>
            <input
              type="text"
              value={serviceQuery}
              onChange={(e) => setServiceQuery(e.target.value)}
              placeholder="e.g. Ceramic coating, towing..."
              className="w-full px-3 py-2 text-sm bg-white border border-[#E4E7EC] rounded-md"
            />
          </div>
          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-5 rounded-md bg-[#FF6B00] hover:bg-[#E55D00] text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            <Search className="w-4 h-4" />
            Find Services
          </button>
        </form>
      )}
    </div>
  );
}
