import React from "react";
import Link from "next/link";
import { Car, Wrench } from "lucide-react";

export function SubmissionTypeTabs({ active }: { active: "vehicle" | "service" }) {
  return (
    <div className="inline-flex flex-wrap sm:flex-nowrap w-full sm:w-auto bg-white border border-[#E4E7EC] rounded-lg p-1 gap-1">
      <Link
        href="/sell/"
        className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-4 py-2 rounded-md text-xs sm:text-sm font-semibold transition-colors ${
          active === "vehicle"
            ? "bg-[#0B2D6B] text-white"
            : "text-[#667085] hover:text-[#0B2D6B] hover:bg-[#F5F7FA]"
        }`}
      >
        <Car className="w-4 h-4 shrink-0" />
        <span>Submit Vehicle Listing</span>
      </Link>
      <Link
        href="/register-business/"
        className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-4 py-2 rounded-md text-xs sm:text-sm font-semibold transition-colors ${
          active === "service"
            ? "bg-[#FF6B00] text-white"
            : "text-[#667085] hover:text-[#0B2D6B] hover:bg-[#F5F7FA]"
        }`}
      >
        <Wrench className="w-4 h-4 shrink-0" />
        <span>Submit Service / Business</span>
      </Link>
    </div>
  );
}
