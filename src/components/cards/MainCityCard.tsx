import React from "react";
import Link from "next/link";
import { ArrowRight, Car, Wrench } from "lucide-react";
import type { MainCitySummary } from "@/db/queries";

export function MainCityCard({ city }: { city: MainCitySummary }) {
  return (
    <article className="group bg-white border border-[#E4E7EC] rounded-lg overflow-hidden hover:border-[#0B2D6B]/40 hover:shadow-md transition-all flex flex-col">
      <Link href={`/districts/${city.districtSlug}/`} className="block relative aspect-video bg-[#EEF3FA] overflow-hidden">
        <img
          src={city.imagePath}
          alt={city.imageAlt}
          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
          loading="lazy"
        />
        <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded bg-[#0B2D6B]/85 text-white text-[10px] font-semibold">
          {city.districtName} District
        </span>
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0B2D6B]/85 via-[#0B2D6B]/40 to-transparent p-3.5 pt-8">
          <p className="text-[11px] font-medium text-white/90 truncate">{city.landmarkName}</p>
        </div>
      </Link>

      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          <div className="space-y-0.5">
            <h3 className="text-lg font-bold text-[#0B2D6B] font-heading leading-tight">{city.name}</h3>
            <p className="text-sm font-semibold text-[#FF6B00] truncate">{city.tamilName}</p>
          </div>
          <p className="mt-1.5 text-xs text-[#667085] line-clamp-2 leading-relaxed">
            {city.description}
          </p>
        </div>

        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2 pt-2.5 border-t border-[#E4E7EC] text-xs">
            <div className="flex items-center gap-1.5 text-[#172033]">
              <Car className="w-3.5 h-3.5 text-[#00A3FF]" />
              <span className="font-semibold tabular-nums">{city.activeVehiclesCount}</span>
              <span className="text-[#667085]">Vehicles</span>
            </div>
            <div className="flex items-center gap-1.5 text-[#172033]">
              <Wrench className="w-3.5 h-3.5 text-[#FF6B00]" />
              <span className="font-semibold tabular-nums">{city.businessesCount}</span>
              <span className="text-[#667085]">Services</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Link
              href={`/vehicles/?district=${city.districtSlug}`}
              className="inline-flex items-center justify-center gap-1 px-2.5 py-2 rounded-md border border-[#0B2D6B] text-[#0B2D6B] hover:bg-[#0B2D6B] hover:text-white text-xs font-semibold transition-colors"
            >
              Vehicles
              <ArrowRight className="w-3 h-3" />
            </Link>
            <Link
              href={`/businesses-in/${city.districtSlug}/`}
              className="inline-flex items-center justify-center gap-1 px-2.5 py-2 rounded-md bg-[#F5F7FA] border border-[#E4E7EC] text-[#0B2D6B] hover:border-[#FF6B00] hover:text-[#FF6B00] text-xs font-semibold transition-colors"
            >
              Businesses
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
