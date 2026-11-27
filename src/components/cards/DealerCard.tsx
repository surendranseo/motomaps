import React from "react";
import Link from "next/link";
import { MapPin, ShieldCheck, ArrowRight, Car } from "lucide-react";
import type { DealerCardData } from "@/db/queries";

export function DealerCard({ dealer }: { dealer: DealerCardData }) {
  return (
    <article className="bg-white border border-[#E4E7EC] rounded-lg p-5 hover:border-[#0B2D6B]/40 hover:shadow-md transition-all flex flex-col justify-between gap-4">
      <div className="space-y-3">
        <div className="flex items-start gap-3.5">
          <div className="w-12 h-12 rounded-md bg-[#0B2D6B] border border-[#E4E7EC] overflow-hidden shrink-0 flex items-center justify-center p-1.5">
            <img
              src={dealer.logoUrl || "/brand/logo-icon-dark.svg"}
              alt={dealer.name}
              className="w-full h-full object-contain"
            />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 flex-wrap">
              {dealer.isFeatured && (
                <span className="px-2 py-0.5 rounded bg-[#FF6B00] text-white text-[10px] font-semibold uppercase">
                  Featured
                </span>
              )}
              {dealer.isVerified && (
                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-semibold">
                  <ShieldCheck className="w-3 h-3" />
                  Verified Dealer
                </span>
              )}
            </div>
            <Link
              href={`/dealer/${dealer.slug}/`}
              className="mt-1 block text-base font-bold text-[#0B2D6B] hover:text-[#00A3FF] transition-colors truncate font-heading"
            >
              {dealer.name}
            </Link>
            <p className="text-xs font-medium text-[#667085]">{dealer.dealerType}</p>
          </div>
        </div>

        <p className="text-xs text-[#667085] line-clamp-2 leading-relaxed">{dealer.description}</p>

        {dealer.brandsCsv && (
          <p className="text-xs text-[#172033]">
            <span className="font-semibold text-[#0B2D6B]">Brands: </span>
            <span className="text-[#667085]">{dealer.brandsCsv}</span>
          </p>
        )}
      </div>

      <div className="pt-3 border-t border-[#E4E7EC] flex items-center justify-between gap-2 text-xs">
        <div className="space-y-1 min-w-0">
          <div className="flex items-center gap-1 text-[#667085]">
            <MapPin className="w-3.5 h-3.5 text-[#FF6B00] shrink-0" />
            <span className="truncate">
              {dealer.localityName ? `${dealer.localityName}, ` : ""}
              {dealer.districtName}
            </span>
          </div>
          <div className="flex items-center gap-1 text-[#172033] font-medium">
            <Car className="w-3.5 h-3.5 text-[#00A3FF] shrink-0" />
            <span className="tabular-nums">{dealer.activeInventoryCount} Active Vehicles</span>
          </div>
        </div>

        <Link
          href={`/dealer/${dealer.slug}/`}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-[#F5F7FA] hover:bg-[#0B2D6B] text-[#0B2D6B] hover:text-white border border-[#E4E7EC] font-semibold transition-colors shrink-0"
        >
          View Profile
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </article>
  );
}
