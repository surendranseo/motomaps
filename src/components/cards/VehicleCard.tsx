import React from "react";
import Link from "next/link";
import { MapPin, ShieldCheck, Fuel, Gauge, Calendar, Settings2 } from "lucide-react";
import type { VehicleCardData } from "@/db/queries";
import { formatINR, formatKm } from "@/lib/format";
import { SaveListingButton } from "@/components/common/SaveListingButton";

export function VehicleCard({
  vehicle,
  initialSaved = false,
}: {
  vehicle: VehicleCardData;
  initialSaved?: boolean;
}) {
  const showVerified = vehicle.isDealerVerified || vehicle.isVerifiedListing;

  return (
    <article className="group bg-white border border-[#E4E7EC] rounded-lg overflow-hidden hover:border-[#0B2D6B]/40 hover:shadow-md transition-all flex flex-col">
      <div className="relative aspect-[4/3] bg-[#F5F7FA] overflow-hidden">
        <Link href={`/vehicle/${vehicle.slug}/`} className="block w-full h-full">
          <img
            src={vehicle.primaryImage}
            alt={vehicle.title}
            className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
            loading="lazy"
          />
        </Link>

        {/* Top badges */}
        <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
          {vehicle.isFeatured && (
            <span className="px-2 py-0.5 rounded bg-[#FF6B00] text-white text-[11px] font-semibold tracking-wide uppercase">
              Featured
            </span>
          )}
          <span className="px-2 py-0.5 rounded bg-[#0B2D6B]/90 text-white text-[11px] font-medium">
            {vehicle.categoryName}
          </span>
        </div>

        {/* Save button */}
        <div className="absolute top-2.5 right-2.5">
          <SaveListingButton vehicleId={vehicle.id} initialSaved={initialSaved} />
        </div>
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          <div className="flex items-start justify-between gap-2">
            <Link
              href={`/vehicle/${vehicle.slug}/`}
              className="text-base font-bold text-[#0B2D6B] hover:text-[#00A3FF] transition-colors line-clamp-2 leading-snug font-heading"
            >
              {vehicle.title}
            </Link>
          </div>

          <p className="mt-1.5 text-xl font-extrabold text-[#172033] tabular-nums font-heading">
            {formatINR(vehicle.priceInr)}
            {vehicle.negotiable && (
              <span className="ml-2 text-xs font-medium text-[#667085] align-middle">Negotiable</span>
            )}
          </p>

          {/* Key Specs Grid */}
          <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs text-[#667085]">
            <div className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#0B2D6B]/70 shrink-0" />
              <span>{vehicle.year}</span>
            </div>
            {vehicle.kmDriven != null ? (
              <div className="flex items-center gap-1.5">
                <Gauge className="w-3.5 h-3.5 text-[#0B2D6B]/70 shrink-0" />
                <span>{vehicle.horsepower ? `${vehicle.kmDriven} hrs` : formatKm(vehicle.kmDriven)}</span>
              </div>
            ) : (
              <div className="flex items-center gap-1.5">
                <Gauge className="w-3.5 h-3.5 text-[#0B2D6B]/70 shrink-0" />
                <span>{vehicle.conditionType === "new" ? "Brand New" : "Used"}</span>
              </div>
            )}
            <div className="flex items-center gap-1.5">
              <Fuel className="w-3.5 h-3.5 text-[#0B2D6B]/70 shrink-0" />
              <span className="truncate">{vehicle.fuelType}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Settings2 className="w-3.5 h-3.5 text-[#0B2D6B]/70 shrink-0" />
              <span className="truncate">
                {vehicle.horsepower
                  ? `${vehicle.horsepower} HP`
                  : vehicle.loadCapacityKg
                    ? `${vehicle.loadCapacityKg} kg`
                    : vehicle.transmission || "Manual"}
              </span>
            </div>
          </div>
        </div>

        <div className="pt-3 border-t border-[#E4E7EC] flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-1 text-[#667085] min-w-0">
            <MapPin className="w-3.5 h-3.5 text-[#FF6B00] shrink-0" />
            <span className="truncate">
              {vehicle.localityName ? `${vehicle.localityName}, ` : ""}
              {vehicle.districtName}
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {showVerified && (
              <span
                title="Verified Seller Account"
                className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 font-medium text-[11px]"
              >
                <ShieldCheck className="w-3 h-3" />
                Verified
              </span>
            )}
            <span className="px-2 py-0.5 rounded bg-[#F5F7FA] text-[#172033] border border-[#E4E7EC] font-medium text-[11px]">
              {vehicle.sellerType === "dealer" ? "Dealer" : "Individual"}
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}
