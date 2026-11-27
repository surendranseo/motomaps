import React from "react";
import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SellVehicleWizard } from "@/components/sell/SellVehicleWizard";
import { SubmissionTypeTabs } from "@/components/common/SubmissionTypeTabs";
import {
  getAllDistricts,
  getBrandsWithModels,
  getCategoriesWithCounts,
  getLocalitiesByDistrictSlugOrAll,
  getPackages,
  isFreeLaunchMode,
} from "@/db/queries";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sell Your Vehicle on MotorMap — Tamil Nadu",
  description:
    "List your car, bike, scooter, EV, commercial vehicle, tractor, or construction equipment on MotorMap across all 38 districts of Tamil Nadu.",
};

export default async function SellVehiclePage() {
  const user = await getCurrentUser();
  const categories = getCategoriesWithCounts();
  const { brands, models } = getBrandsWithModels();
  const districts = getAllDistricts();
  const localities = getLocalitiesByDistrictSlugOrAll();
  const packages = getPackages();

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F7FA]">
      <SiteHeader />
      <main className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        <SubmissionTypeTabs active="vehicle" />

        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0B2D6B] font-heading">
            Sell Your Vehicle on MotorMap
          </h1>
          <p className="text-xs sm:text-sm text-[#667085] mt-1">
            Follow our guided 13-step workflow to publish your listing and connect directly with buyers across Tamil Nadu.
          </p>
        </div>

        <SellVehicleWizard
          categories={categories}
          brands={brands}
          models={models}
          districts={districts}
          localities={localities}
          packages={packages}
          user={user}
          freeLaunch={isFreeLaunchMode()}
        />
      </main>
      <SiteFooter />
    </div>
  );
}
