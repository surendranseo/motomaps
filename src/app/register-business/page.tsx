import React from "react";
import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import {
  getAllDistricts,
  getBusinessCategoriesWithCounts,
  getLocalitiesByDistrictSlugOrAll,
  getPackages,
  isFreeLaunchMode,
} from "@/db/queries";
import { getCurrentUser } from "@/lib/auth";
import { RegisterBusinessForm } from "@/components/businesses/RegisterBusinessForm";
import { SubmissionTypeTabs } from "@/components/common/SubmissionTypeTabs";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Register Your Automotive Service or Business",
  description:
    "Add your car service centre, bike garage, rental company, spare parts store, detailing studio, or EV charging station to MotorMap Tamil Nadu.",
};

export default async function RegisterBusinessPage() {
  const user = await getCurrentUser();
  const categories = getBusinessCategoriesWithCounts();
  const districts = getAllDistricts();
  const localities = getLocalitiesByDistrictSlugOrAll();
  const packages = getPackages();

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F7FA]">
      <SiteHeader />
      <main className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-6">
        <SubmissionTypeTabs active="service" />

        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0B2D6B] font-heading">
            Register Your Automotive Service or Business
          </h1>
          <p className="text-xs sm:text-sm text-[#667085]">
            Submit your workshop, rental fleet, detailing studio, spare parts shop, or EV charging hub for directory approval across Tamil Nadu.
          </p>
        </div>

        <RegisterBusinessForm
          categories={categories}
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
