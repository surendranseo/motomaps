import React from "react";
import Link from "next/link";
import { MapPin, Clock, ArrowRight, ShieldCheck } from "lucide-react";
import type { BusinessCardData } from "@/db/queries";

export function BusinessCard({ business }: { business: BusinessCardData }) {
  return (
    <article className="bg-white border border-[#E4E7EC] rounded-lg p-5 hover:border-[#0B2D6B]/40 hover:shadow-md transition-all flex flex-col justify-between gap-4">
      <div className="space-y-3">
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-md bg-[#F5F7FA] border border-[#E4E7EC] shrink-0 flex items-center justify-center p-1.5">
            <img
              src={business.logoUrl || "/brand/logo-icon.svg"}
              alt={business.name}
              className="w-full h-full object-contain"
            />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="px-2 py-0.5 rounded bg-[#0B2D6B]/10 text-[#0B2D6B] text-[10px] font-semibold">
                {business.categoryName}
              </span>
              {business.isFeatured && (
                <span className="px-2 py-0.5 rounded bg-[#FF6B00] text-white text-[10px] font-semibold uppercase">
                  Featured
                </span>
              )}
              {business.isVerified && (
                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 text-[10px] font-semibold">
                  <ShieldCheck className="w-3 h-3" />
                  Verified
                </span>
              )}
            </div>
            <Link
              href={`/business/${business.slug}/`}
              className="mt-1 block text-base font-bold text-[#0B2D6B] hover:text-[#00A3FF] transition-colors truncate font-heading"
            >
              {business.name}
            </Link>
          </div>
        </div>

        <p className="text-xs text-[#667085] line-clamp-2 leading-relaxed">{business.description}</p>

        {business.services.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {business.services.slice(0, 3).map((srv) => (
              <span
                key={srv}
                className="px-2 py-0.5 rounded bg-[#F5F7FA] border border-[#E4E7EC] text-[11px] text-[#172033]"
              >
                {srv}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="pt-3 border-t border-[#E4E7EC] flex items-center justify-between gap-2 text-xs">
        <div className="space-y-1 min-w-0 text-[#667085]">
          <div className="flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-[#FF6B00] shrink-0" />
            <span className="truncate">
              {business.localityName ? `${business.localityName}, ` : ""}
              {business.districtName}
            </span>
          </div>
          <div className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-[#0B2D6B]/70 shrink-0" />
            <span className="truncate">{business.workingHours}</span>
          </div>
        </div>

        <Link
          href={`/business/${business.slug}/`}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md border border-[#0B2D6B] text-[#0B2D6B] hover:bg-[#0B2D6B] hover:text-white font-semibold transition-colors shrink-0"
        >
          Details
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </article>
  );
}
