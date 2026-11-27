import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Car, Wrench, Building2, ArrowRight, CheckCircle2, Clock } from "lucide-react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/db";
import { formatINR, statusBadgeLabel } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Submit a Vehicle Listing or Automotive Service",
  description:
    "List a vehicle for sale, register an automotive service business, or set up a dealership storefront across Tamil Nadu on MotorMap.",
};

export default async function SubmitHubPage() {
  const user = await getCurrentUser();
  const db = getDb();

  const myVehicles = user
    ? (db
        .prepare("SELECT id, reference_code, title, price_inr, status, slug FROM vehicles WHERE user_id = ? ORDER BY created_at DESC LIMIT 5")
        .all(user.id) as any[])
    : [];

  const myBusinesses = user
    ? (db
        .prepare("SELECT id, name, slug, approval_status FROM businesses WHERE user_id = ? ORDER BY created_at DESC LIMIT 5")
        .all(user.id) as any[])
    : [];

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F7FA]">
      <SiteHeader />

      <main className="flex-1">
        <section className="bg-[#0B2D6B] text-white py-10 sm:py-12">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-2">
            <h1 className="text-2xl sm:text-4xl font-extrabold text-white font-heading">
              Submit a Vehicle Listing or Automotive Service
            </h1>
            <p className="text-sm sm:text-base text-slate-200 max-w-2xl">
              Choose what you want to list on MotorMap across Tamil Nadu — individual vehicle listings, service workshops, or full dealerships.
            </p>
          </div>
        </section>

        <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Vehicle Listing */}
            <div className="bg-white border-2 border-[#0B2D6B] rounded-lg p-6 flex flex-col justify-between gap-6">
              <div className="space-y-3">
                <div className="w-11 h-11 rounded-lg bg-[#0B2D6B] text-white flex items-center justify-center">
                  <Car className="w-6 h-6" />
                </div>
                <h2 className="text-xl font-extrabold text-[#0B2D6B] font-heading">Sell a Vehicle</h2>
                <p className="text-xs sm:text-sm text-[#667085] leading-relaxed">
                  Cars, bikes, scooters, EVs, commercial trucks, buses, vans, tractors, or construction machinery.
                </p>
                <ul className="space-y-1.5 text-xs text-[#172033]">
                  <li className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Free Standard or Featured Boost</li>
                  <li className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Multi-photo upload &amp; draft saving</li>
                  <li className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Direct buyer calls &amp; WhatsApp</li>
                </ul>
              </div>
              <Link
                href="/sell/"
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-md bg-[#FF6B00] hover:bg-[#E55D00] text-white text-sm font-semibold transition-colors"
              >
                List Your Vehicle <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Service / Automotive Business */}
            <div className="bg-white border-2 border-[#FF6B00] rounded-lg p-6 flex flex-col justify-between gap-6">
              <div className="space-y-3">
                <div className="w-11 h-11 rounded-lg bg-[#FF6B00] text-white flex items-center justify-center">
                  <Wrench className="w-6 h-6" />
                </div>
                <h2 className="text-xl font-extrabold text-[#0B2D6B] font-heading">List a Service / Business</h2>
                <p className="text-xs sm:text-sm text-[#667085] leading-relaxed">
                  Car/bike service centres, rentals, spare parts, accessories, detailing, tyres, towing, insurance, or EV charging.
                </p>
                <ul className="space-y-1.5 text-xs text-[#172033]">
                  <li className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Free Basic or Featured Partner</li>
                  <li className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Logo, cover, gallery &amp; services list</li>
                  <li className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Listed in your TN district directory</li>
                </ul>
              </div>
              <Link
                href="/register-business/"
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-md bg-[#0B2D6B] hover:bg-[#071E4A] text-white text-sm font-semibold transition-colors"
              >
                Submit Your Service <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Dealer Showroom */}
            <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 flex flex-col justify-between gap-6">
              <div className="space-y-3">
                <div className="w-11 h-11 rounded-lg bg-[#F5F7FA] text-[#0B2D6B] border border-[#E4E7EC] flex items-center justify-center">
                  <Building2 className="w-6 h-6" />
                </div>
                <h2 className="text-xl font-extrabold text-[#0B2D6B] font-heading">Dealer Showroom</h2>
                <p className="text-xs sm:text-sm text-[#667085] leading-relaxed">
                  New or pre-owned car, bike, EV, commercial, or tractor dealership with multi-vehicle inventory slots.
                </p>
                <ul className="space-y-1.5 text-xs text-[#172033]">
                  <li className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> 20 to 75+ inventory slots</li>
                  <li className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Lead CRM &amp; team staff permissions</li>
                  <li className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Dedicated showroom profile URL</li>
                </ul>
              </div>
              <Link
                href="/register/"
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-md border border-[#0B2D6B] text-[#0B2D6B] hover:bg-[#0B2D6B] hover:text-white text-sm font-semibold transition-colors"
              >
                Register Dealership <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Live User Submissions Status (if signed in) */}
          {user && (myVehicles.length > 0 || myBusinesses.length > 0) && (
            <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-extrabold text-[#0B2D6B] font-heading flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#FF6B00]" />
                  Your Recent Submissions ({user.name})
                </h2>
                <Link
                  href={user.role === "admin" ? "/admin/" : `/dashboard/${user.role}/`}
                  className="text-xs font-semibold text-[#00A3FF] hover:underline"
                >
                  Open Full Dashboard →
                </Link>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                {myVehicles.map((v) => (
                  <div key={`v-${v.id}`} className="p-3 rounded bg-[#F5F7FA] border border-[#E4E7EC] flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-bold text-[#0B2D6B] truncate">{v.title}</p>
                      <p className="text-[#667085]">{v.reference_code} · {formatINR(v.price_inr)}</p>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-white border font-semibold shrink-0">{statusBadgeLabel(v.status)}</span>
                  </div>
                ))}
                {myBusinesses.map((b) => (
                  <div key={`b-${b.id}`} className="p-3 rounded bg-[#F5F7FA] border border-[#E4E7EC] flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-bold text-[#0B2D6B] truncate">{b.name}</p>
                      <p className="text-[#667085]">MM-BIZ-{b.id} · Service Business</p>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-white border font-semibold capitalize shrink-0">{b.approval_status}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
