import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { getAllDistricts, getMainCitiesWithCounts } from "@/db/queries";
import { DistrictDirectoryClient } from "@/components/districts/DistrictDirectoryClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "All 38 Tamil Nadu Districts & Main Cities — Vehicles, Dealers & Services",
  description:
    "Explore cars, bikes, commercial vehicles, dealers, and automotive service businesses across all 38 official districts and main cities of Tamil Nadu on MotorMap.",
};

export default function DistrictsDirectoryPage() {
  const districts = getAllDistricts();
  const mainCities = getMainCitiesWithCounts();

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F7FA]">
      <SiteHeader />

      <main className="flex-1">
        <section className="bg-[#0B2D6B] text-white py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
            <nav className="text-xs text-slate-300 flex items-center gap-2">
              <Link href="/" className="hover:text-white">Home</Link>
              <span>/</span>
              <span className="text-white font-medium">Tamil Nadu Districts</span>
            </nav>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white font-heading">
              Explore All 38 Districts of Tamil Nadu
            </h1>
            <p className="text-sm sm:text-base text-slate-200 max-w-2xl">
              Select any district to view live vehicles, approved dealerships, local towns, and automotive service providers.
            </p>
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <DistrictDirectoryClient districts={districts} mainCities={mainCities} />
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
