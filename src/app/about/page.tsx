import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2, MapPin, Shield } from "lucide-react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";

export const metadata: Metadata = {
  title: "About MotorMap — Connecting People with Vehicles and Automotive Businesses",
  description:
    "Learn about MotorMap (motormap.in), our vehicle marketplace and automotive business directory launching across all 38 districts of Tamil Nadu.",
};

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F5F7FA]">
      <SiteHeader />

      <main className="flex-1">
        <section className="bg-[#0B2D6B] text-white py-14">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-orange-300">About MotorMap</p>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white font-heading">
              Connecting People with Vehicles and Automotive Businesses.
            </h1>
            <p className="text-base text-slate-200 max-w-3xl leading-relaxed">
              MotorMap (motormap.in) is built to give buyers, sellers, dealerships, and automotive service providers one structured, location-first platform across Tamil Nadu.
            </p>
          </div>
        </section>

        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
          <section className="bg-white border border-[#E4E7EC] rounded-lg p-6 sm:p-8 space-y-4">
            <h2 className="text-2xl font-extrabold text-[#0B2D6B] font-heading">Our Purpose</h2>
            <p className="text-sm text-[#172033] leading-relaxed">
              Finding a pre-owned car in Coimbatore, a commercial pickup in Tiruppur, a farm tractor in Thanjavur, or a reliable towing service on the Salem highway often requires searching scattered classifieds and unverified contacts. MotorMap organizes vehicle listings, dealership showrooms, and automotive workshops by district and locality so buyers and vehicle owners can connect directly with confidence.
            </p>
          </section>

          <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-3">
              <h2 className="text-xl font-extrabold text-[#0B2D6B] font-heading">Our Marketplace</h2>
              <p className="text-sm text-[#667085] leading-relaxed">
                MotorMap is a discovery and connection marketplace. Buyers discover vehicles, compare seller-provided specifications, and speak directly with sellers by phone, WhatsApp, or enquiry form—without forced intermediary escrow or vehicle delivery markups.
              </p>
            </div>
            <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-3">
              <h2 className="text-xl font-extrabold text-[#0B2D6B] font-heading">Who Can Use MotorMap</h2>
              <ul className="space-y-2 text-sm text-[#172033]">
                {[
                  "Individual vehicle buyers across Tamil Nadu",
                  "Private owners selling a car, bike, or scooter",
                  "New, pre-owned, commercial, EV, and tractor dealerships",
                  "Service centres, rentals, tyre shops, parts stores, and towing operators",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#FF6B00] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section className="bg-white border border-[#E4E7EC] rounded-lg p-6 sm:p-8 space-y-4">
            <h2 className="text-2xl font-extrabold text-[#0B2D6B] font-heading">
              Vehicle Categories &amp; Automotive Businesses
            </h2>
            <p className="text-sm text-[#667085] leading-relaxed">
              MotorMap supports 14 vehicle categories—Cars, Bikes, Scooters, Electric Cars, Electric Bikes, Commercial Vehicles, Trucks, Buses, Vans, Tractors, Agricultural Vehicles, Construction Equipment, Heavy Machinery, and Specialty Vehicles—alongside 15 local automotive business categories.
            </p>
          </section>

          <section className="bg-white border border-[#E4E7EC] rounded-lg p-6 sm:p-8 space-y-4">
            <div className="flex items-center gap-2 text-[#FF6B00] text-xs font-semibold uppercase tracking-wider">
              <MapPin className="w-4 h-4" />
              Tamil Nadu Launch Focus
            </div>
            <h2 className="text-2xl font-extrabold text-[#0B2D6B] font-heading">
              Built for All 38 Districts of Tamil Nadu, Ready for India
            </h2>
            <p className="text-sm text-[#667085] leading-relaxed">
              Our initial launch covers every official Tamil Nadu district from Chennai and Chengalpattu to Coimbatore, Madurai, Salem, Tiruchirappalli, Thanjavur, The Nilgiris, and Kanniyakumari, with an extensible state–district–locality architecture designed for seamless expansion across other Indian states.
            </p>
            <div className="flex items-center gap-2 text-xs text-[#667085] pt-2">
              <Shield className="w-4 h-4 text-emerald-600" />
              <span>Every public listing undergoes moderation review before appearing in search results.</span>
            </div>
          </section>

          <section className="bg-[#0B2D6B] text-white rounded-lg p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-extrabold text-white font-heading">Start Exploring MotorMap</h2>
              <p className="text-sm text-slate-300 mt-1">Browse vehicles, discover dealers, or list your vehicle today.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/vehicles/" className="px-4 py-2.5 rounded-md bg-white text-[#0B2D6B] text-sm font-semibold">
                Browse Vehicles
              </Link>
              <Link href="/sell/" className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-md bg-[#FF6B00] text-white text-sm font-semibold">
                List Vehicle <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </section>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
