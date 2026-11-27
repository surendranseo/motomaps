import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MapPin, Clock, Globe, Phone, ShieldCheck, CheckCircle2 } from "lucide-react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { getDealerBySlug, searchVehicles } from "@/db/queries";
import { VehicleCard } from "@/components/cards/VehicleCard";
import { EnquiryForm } from "@/components/common/EnquiryModalOrForm";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const dealer = getDealerBySlug(slug);
  if (!dealer) return { title: "Dealer Not Found" };
  return {
    title: `${dealer.name} — ${dealer.dealer_type} in ${dealer.district_name}`,
    description: dealer.description,
  };
}

export default async function DealerProfilePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const dealer = getDealerBySlug(slug);
  if (!dealer) notFound();

  const user = await getCurrentUser();
  const inventory = searchVehicles({ dealerSlug: dealer.slug, limit: 24 }).items;

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F7FA]">
      <SiteHeader currentDistrictSlug={dealer.district_slug} />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <nav className="text-xs text-[#667085] flex flex-wrap items-center gap-1.5">
          <Link href="/" className="hover:text-[#0B2D6B]">Home</Link>
          <span>/</span>
          <Link href="/dealers/" className="hover:text-[#0B2D6B]">Dealers</Link>
          <span>/</span>
          <Link href={`/districts/${dealer.district_slug}/`} className="hover:text-[#0B2D6B]">{dealer.district_name}</Link>
          <span>/</span>
          <span className="text-[#0B2D6B] font-semibold">{dealer.name}</span>
        </nav>

        {/* Dealer Cover & Header */}
        <div className="bg-white border border-[#E4E7EC] rounded-lg overflow-hidden">
          <div className="h-36 sm:h-56 bg-[#0B2D6B] relative">
            {dealer.cover_url && (
              <img src={dealer.cover_url} alt={dealer.name} className="w-full h-full object-cover opacity-55" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B2D6B]/85 to-transparent" />
          </div>

          <div className="px-4 pb-5 pt-0 sm:p-6 flex flex-col md:flex-row md:items-end justify-between gap-5 relative">
            <div className="flex flex-col sm:flex-row sm:items-end gap-3 sm:gap-4">
              <div className="-mt-9 sm:-mt-16 w-16 h-16 sm:w-20 sm:h-20 rounded-lg bg-[#0B2D6B] border-4 border-white shadow-md p-2 flex items-center justify-center shrink-0 relative z-10">
                <img
                  src={dealer.logo_url || "/brand/logo-icon-dark.svg"}
                  alt={dealer.name}
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="pt-1 sm:pt-0">
                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                  <span className="px-2 py-0.5 rounded bg-[#0B2D6B] text-white text-xs font-semibold">
                    {dealer.dealer_type}
                  </span>
                  {dealer.is_verified === 1 && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      Verified Dealer
                    </span>
                  )}
                  {dealer.is_featured === 1 && (
                    <span className="px-2 py-0.5 rounded bg-[#FF6B00] text-white text-xs font-semibold">
                      Featured
                    </span>
                  )}
                </div>
                <h1 className="text-xl sm:text-3xl font-extrabold text-[#0B2D6B] font-heading mt-1.5">
                  {dealer.name}
                </h1>
                <p className="text-xs sm:text-sm text-[#667085] flex items-center gap-1.5 mt-0.5">
                  <MapPin className="w-4 h-4 text-[#FF6B00] shrink-0" />
                  {dealer.locality_name ? `${dealer.locality_name}, ` : ""}
                  {dealer.district_name} ({dealer.district_tamil})
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2.5 shrink-0">
              <a
                href={`tel:+91${dealer.phone.slice(-10)}`}
                className="inline-flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2.5 rounded-md bg-[#0B2D6B] hover:bg-[#071E4A] text-white text-xs sm:text-sm font-semibold"
              >
                <Phone className="w-4 h-4 shrink-0" />
                <span>+91 {dealer.phone.slice(-10)}</span>
              </a>
              <a
                href={`https://wa.me/91${(dealer.whatsapp || dealer.phone).slice(-10)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2.5 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold"
              >
                WhatsApp Dealer
              </a>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* Left 2 Columns: About, Services, Inventory */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-4">
              <h2 className="text-lg font-extrabold text-[#0B2D6B] font-heading">About Showroom</h2>
              <p className="text-sm text-[#172033] leading-relaxed">{dealer.description}</p>
              {dealer.brands_csv && (
                <p className="text-sm">
                  <span className="font-semibold text-[#0B2D6B]">Brands Handled: </span>
                  <span className="text-[#667085]">{dealer.brands_csv}</span>
                </p>
              )}

              {dealer.services.length > 0 && (
                <div className="pt-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#667085] mb-2.5">
                    Services Provided
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {dealer.services.map((srv: string) => (
                      <div key={srv} className="flex items-center gap-2 text-sm text-[#172033]">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span>{srv}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Inventory */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-extrabold text-[#0B2D6B] font-heading">
                  Active Vehicle Inventory ({inventory.length})
                </h2>
              </div>
              {inventory.length === 0 ? (
                <div className="bg-white border border-[#E4E7EC] rounded-lg p-8 text-center text-sm text-[#667085]">
                  No active vehicles listed by this dealer right now. Send an enquiry to ask about upcoming stock.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {inventory.map((v) => (
                    <VehicleCard key={v.id} vehicle={v} />
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Contact Details & Enquiry */}
          <aside className="space-y-5">
            <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-3 text-sm">
              <h3 className="text-base font-extrabold text-[#0B2D6B] font-heading">Showroom Information</h3>
              <div className="space-y-2.5 text-xs text-[#667085]">
                <p className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-[#FF6B00] shrink-0 mt-0.5" />
                  <span>{dealer.address || `${dealer.district_name}, Tamil Nadu`}</span>
                </p>
                <p className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#0B2D6B] shrink-0" />
                  <span>{dealer.opening_hours}</span>
                </p>
                {dealer.website && (
                  <p className="flex items-center gap-2">
                    <Globe className="w-4 h-4 text-[#00A3FF] shrink-0" />
                    <a href={dealer.website} target="_blank" rel="noopener noreferrer" className="text-[#00A3FF] hover:underline truncate">
                      {dealer.website}
                    </a>
                  </p>
                )}
              </div>
            </div>

            <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-3">
              <h3 className="text-base font-extrabold text-[#0B2D6B] font-heading">Enquire with {dealer.name}</h3>
              <EnquiryForm
                targetType="dealer"
                targetId={dealer.id}
                targetLabel={dealer.name}
                defaultName={user?.name || ""}
                defaultPhone={user?.mobile || ""}
                defaultEmail={user?.email || ""}
              />
            </div>
          </aside>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
