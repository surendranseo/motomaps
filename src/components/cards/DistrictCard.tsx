import React from "react";
import Link from "next/link";
import { ArrowRight, Car, Building2 } from "lucide-react";
import type { DistrictSummary } from "@/db/queries";

export function DistrictCard({ district }: { district: DistrictSummary }) {
  return (
    <article className="group bg-white border border-[#E4E7EC] rounded-lg overflow-hidden hover:border-[#0B2D6B]/40 hover:shadow-md transition-all flex flex-col">
      <Link href={`/districts/${district.slug}/`} className="block relative aspect-video bg-[#EEF3FA] overflow-hidden">
        <img
          src={district.imagePath}
          alt={district.imageAlt}
          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
          loading="lazy"
        />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0B2D6B]/85 via-[#0B2D6B]/40 to-transparent p-3.5 pt-8">
          <p className="text-[11px] font-medium text-white/90 truncate">{district.landmarkName}</p>
        </div>
      </Link>

      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          <div className="space-y-0.5">
            <h3 className="text-lg font-bold text-[#0B2D6B] font-heading leading-tight">{district.name}</h3>
            <p className="text-sm font-semibold text-[#FF6B00] truncate">{district.tamilName}</p>
          </div>
          <p className="mt-1.5 text-xs text-[#667085] line-clamp-2 leading-relaxed">
            {district.description}
          </p>
        </div>

        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2 pt-2.5 border-t border-[#E4E7EC] text-xs">
            <div className="flex items-center gap-1.5 text-[#172033]">
              <Car className="w-3.5 h-3.5 text-[#00A3FF]" />
              <span className="font-semibold tabular-nums">{district.activeVehiclesCount}</span>
              <span className="text-[#667085]">Vehicles</span>
            </div>
            <div className="flex items-center gap-1.5 text-[#172033]">
              <Building2 className="w-3.5 h-3.5 text-[#0B2D6B]" />
              <span className="font-semibold tabular-nums">{district.dealersCount}</span>
              <span className="text-[#667085]">Dealers</span>
            </div>
          </div>

          <Link
            href={`/districts/${district.slug}/`}
            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-md border border-[#0B2D6B] text-[#0B2D6B] hover:bg-[#0B2D6B] hover:text-white text-xs font-semibold transition-colors"
          >
            View Vehicles
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
