"use client";

import React, { useMemo, useState } from "react";
import { Search } from "lucide-react";
import type { DistrictSummary, MainCitySummary } from "@/db/queries";
import { DistrictCard } from "@/components/cards/DistrictCard";
import { MainCityCard } from "@/components/cards/MainCityCard";

const REGIONS = ["all", "Northern", "Western", "Central", "Cauvery Delta", "Southern"];

export function DistrictDirectoryClient({
  districts,
  mainCities = [],
}: {
  districts: DistrictSummary[];
  mainCities?: MainCitySummary[];
}) {
  const [query, setQuery] = useState("");
  const [region, setRegion] = useState("all");
  const [sortAsc, setSortAsc] = useState(true);

  const filteredCities = useMemo(() => {
    const q = query.trim().toLowerCase();
    return mainCities
      .filter((c) => (region === "all" ? true : c.region === region))
      .filter(
        (c) =>
          !q ||
          c.name.toLowerCase().includes(q) ||
          c.tamilName.includes(query.trim()) ||
          c.districtName.toLowerCase().includes(q) ||
          c.landmarkName.toLowerCase().includes(q)
      )
      .sort((a, b) => (sortAsc ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name)));
  }, [mainCities, query, region, sortAsc]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return districts
      .filter((d) => (region === "all" ? true : d.region === region))
      .filter(
        (d) =>
          !q ||
          d.name.toLowerCase().includes(q) ||
          d.tamilName.includes(query.trim()) ||
          d.landmarkName.toLowerCase().includes(q)
      )
      .sort((a, b) => (sortAsc ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name)));
  }, [districts, query, region, sortAsc]);

  return (
    <div className="space-y-6">
      <div className="bg-white border border-[#E4E7EC] rounded-lg p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#667085] absolute left-3 top-3" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search district or main city (Hosur, Ooty, தமிழ்)..."
            className="w-full pl-9 pr-4 py-2 text-sm border border-[#E4E7EC] rounded-md focus:outline-none focus:border-[#00A3FF]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {REGIONS.map((reg) => (
            <button
              key={reg}
              type="button"
              onClick={() => setRegion(reg)}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                region === reg
                  ? "bg-[#0B2D6B] text-white"
                  : "bg-[#F5F7FA] text-[#172033] border border-[#E4E7EC] hover:border-[#0B2D6B]"
              }`}
            >
              {reg === "all" ? "All Regions (38)" : reg}
            </button>
          ))}

          <button
            type="button"
            onClick={() => setSortAsc((s) => !s)}
            className="px-3 py-1.5 rounded-md text-xs font-semibold bg-white border border-[#E4E7EC] text-[#0B2D6B] hover:bg-[#F5F7FA] cursor-pointer"
          >
            Sort: {sortAsc ? "A → Z" : "Z → A"}
          </button>
        </div>
      </div>

      {filteredCities.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-extrabold text-[#0B2D6B] font-heading">
              Main Cities &amp; Automotive Hubs ({filteredCities.length})
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filteredCities.map((city) => (
              <MainCityCard key={city.slug} city={city} />
            ))}
          </div>
        </div>
      )}

      <p className="text-xs font-medium text-[#667085]">
        Showing {filtered.length} of {districts.length} official Tamil Nadu districts
      </p>

      {filtered.length === 0 && filteredCities.length === 0 ? (
        <div className="bg-white border border-[#E4E7EC] rounded-lg p-12 text-center space-y-2">
          <p className="text-base font-bold text-[#0B2D6B]">No matching districts found</p>
          <p className="text-sm text-[#667085]">Try clearing your search or selecting &quot;All Regions&quot;.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filtered.map((d) => (
            <DistrictCard key={d.id} district={d} />
          ))}
        </div>
      )}
    </div>
  );
}
