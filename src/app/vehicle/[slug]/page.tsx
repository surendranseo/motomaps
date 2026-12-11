import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  MapPin,
  ShieldCheck,
  AlertTriangle,
  Info,
  Building2,
  ArrowRight,
  Lock,
} from "lucide-react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { getVehicleBySlug, searchVehicles } from "@/db/queries";
import { formatINR, formatKm, formatDate } from "@/lib/format";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/db";
import { SaveListingButton } from "@/components/common/SaveListingButton";
import { EnquiryForm } from "@/components/common/EnquiryModalOrForm";
import {
  ReportListingButton,
  VehicleContactActions,
  VehicleGallery,
} from "@/components/vehicles/VehicleDetailInteractive";
import { VehicleCard } from "@/components/cards/VehicleCard";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const v = getVehicleBySlug(slug);
  if (!v) return { title: "Listing Not Found" };
  return {
    title: `${v.title} in ${v.district_name} — ${formatINR(v.price_inr)}`,
    description: `${v.title} (${v.fuel_type}) available in ${v.district_name}, Tamil Nadu. Listed on MotorMap.`,
  };
}

export default async function VehicleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const v = getVehicleBySlug(slug);
  if (!v) notFound();

  const user = await getCurrentUser();
  // Non-active listings are only visible to owner or admin
  if (v.status !== "active" && user?.id !== v.user_id && user?.role !== "admin") {
    notFound();
  }

  let isSaved = false;
  if (user) {
    const sv = getDb()
      .prepare("SELECT id FROM saved_vehicles WHERE user_id = ? AND vehicle_id = ?")
      .get(user.id, v.id);
    isSaved = Boolean(sv);
  }

  const similarVehicles = searchVehicles({ category: v.category_slug, limit: 5 })
    .items.filter((item) => item.id !== v.id)
    .slice(0, 4);

  const moreFromSeller = v.dealer_slug
    ? searchVehicles({ dealerSlug: v.dealer_slug, limit: 5 })
        .items.filter((item) => item.id !== v.id)
        .slice(0, 3)
    : [];

  const isVerifiedAccount = Boolean(v.dealer_verified || v.is_verified_listing);

  const specs = [
    { label: "Category", value: v.category_name },
    { label: "Manufacturer", value: v.brand_name },
    { label: "Model & Variant", value: `${v.model_name}${v.variant ? " " + v.variant : ""}` },
    { label: "Manufacturing Year", value: String(v.year) },
    { label: "Condition", value: v.condition_type === "new" ? "New" : "Used" },
    { label: "Fuel Type", value: v.fuel_type },
    v.transmission ? { label: "Transmission", value: v.transmission } : null,
    v.km_driven != null
      ? {
          label: v.horsepower ? "Engine Hours" : "Kilometres Driven",
          value: v.horsepower ? `${v.km_driven} hrs` : formatKm(v.km_driven),
        }
      : null,
    v.ownership_count ? { label: "Ownership", value: `${v.ownership_count} Owner` } : null,
    v.body_type ? { label: "Body Type", value: v.body_type } : null,
    v.engine_cc ? { label: "Engine Capacity", value: `${v.engine_cc} cc` } : null,
    v.load_capacity_kg ? { label: "Load Capacity", value: `${v.load_capacity_kg} kg` } : null,
    v.horsepower ? { label: "Horsepower", value: `${v.horsepower} HP` } : null,
    v.rto_code ? { label: "RTO Code", value: v.rto_code } : null,
  ].filter(Boolean) as { label: string; value: string }[];

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F7FA]">
      <SiteHeader currentDistrictSlug={v.district_slug} />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 space-y-10">
        {v.status !== "active" && (
          <div className="p-4 rounded-lg bg-amber-50 border border-amber-300 text-xs sm:text-sm text-amber-950 flex flex-wrap items-center justify-between gap-2">
            <div>
              <strong>Admin / Owner Preview Only:</strong> This listing is currently{" "}
              <span className="uppercase font-bold">{v.status}</span> and is{" "}
              <strong>not visible</strong> on public search or directory pages.
              {v.rejection_reason ? ` Reason: ${v.rejection_reason}` : ""}
            </div>
            <Link href={user?.role === "admin" ? "/admin/" : "/dashboard/"} className="px-3 py-1 rounded bg-[#0B2D6B] text-white text-xs font-semibold">
              Back to Dashboard
            </Link>
          </div>
        )}

        {/* Breadcrumb */}
        <nav className="text-xs text-[#667085] flex flex-wrap items-center gap-1.5">
          <Link href="/" className="hover:text-[#0B2D6B]">Home</Link>
          <span>/</span>
          <Link href={`/vehicles/${v.category_slug}/`} className="hover:text-[#0B2D6B]">{v.category_name}</Link>
          <span>/</span>
          <Link href={`/districts/${v.district_slug}/`} className="hover:text-[#0B2D6B]">{v.district_name}</Link>
          <span>/</span>
          <span className="text-[#0B2D6B] font-semibold truncate">{v.title}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* Left 2 Columns: Gallery + Specs + Description */}
          <div className="lg:col-span-2 space-y-6">
            <VehicleGallery images={v.images} title={v.title} />

            {/* Title & Price Header Card */}
            <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded bg-[#0B2D6B] text-white text-xs font-semibold">
                      {v.category_name}
                    </span>
                    {v.is_featured === 1 && (
                      <span className="px-2.5 py-0.5 rounded bg-[#FF6B00] text-white text-xs font-semibold">
                        Featured
                      </span>
                    )}
                    <span className="text-xs text-[#667085] font-mono">Ref: {v.reference_code}</span>
                  </div>
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0B2D6B] font-heading">{v.title}</h1>
                  <p className="text-sm text-[#667085] flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-[#FF6B00]" />
                    {v.locality_name ? `${v.locality_name}, ` : ""}
                    {v.district_name} ({v.district_tamil}), Tamil Nadu
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <p className="text-2xl sm:text-3xl font-extrabold text-[#172033] tabular-nums font-heading">
                      {formatINR(v.price_inr)}
                    </p>
                    <p className="text-xs text-[#667085]">
                      {v.negotiable ? "Price negotiable" : "Fixed price"} · Listed {formatDate(v.created_at)}
                    </p>
                  </div>
                  <SaveListingButton vehicleId={v.id} initialSaved={isSaved} className="w-10 h-10" />
                </div>
              </div>
            </div>

            {/* Seller-Provided vs Independently Verified Transparency Notice */}
            <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#E4E7EC]">
                <h2 className="text-lg font-extrabold text-[#0B2D6B] font-heading">Vehicle Specifications</h2>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#F5F7FA] border border-[#E4E7EC] text-[11px] font-medium text-[#667085]">
                  <Info className="w-3.5 h-3.5 text-[#00A3FF]" />
                  Seller-Provided Specifications
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {specs.map((s) => (
                  <div key={s.label} className="p-3 rounded-md bg-[#F5F7FA] border border-[#E4E7EC]">
                    <p className="text-[11px] text-[#667085] font-medium">{s.label}</p>
                    <p className="text-sm font-bold text-[#0B2D6B] mt-0.5">{s.value}</p>
                  </div>
                ))}
              </div>

              <div className="p-3.5 rounded-md bg-blue-50/70 border border-blue-200 text-xs text-[#172033] flex items-start gap-2.5">
                <Lock className="w-4 h-4 text-[#0B2D6B] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#0B2D6B]">Information &amp; Document Privacy Notice</p>
                  <p className="text-[#667085] mt-0.5">
                    Specifications above are provided by the seller. Registration certificates, chassis records, and owner IDs are kept private for safety and should be inspected directly in person prior to purchase.
                    {isVerifiedAccount
                      ? " This seller account has passed MotorMap business/identity verification."
                      : " MotorMap has not independently inspected this vehicle mechanically."}
                  </p>
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-3">
              <h2 className="text-lg font-extrabold text-[#0B2D6B] font-heading">Seller Description</h2>
              <p className="text-sm text-[#172033] whitespace-pre-line leading-relaxed">{v.description}</p>
              <div className="pt-3 border-t border-[#E4E7EC]">
                <ReportListingButton vehicleId={v.id} />
              </div>
            </div>
          </div>

          {/* Right Sidebar: Seller Info + Contact + Enquiry + Safety */}
          <aside className="space-y-5">
            <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#667085]">
                    {v.seller_type === "dealer" ? "Dealership Listing" : "Individual Owner"}
                  </p>
                  <h2 className="text-lg font-extrabold text-[#0B2D6B] font-heading mt-0.5">
                    {v.dealer_name || v.contact_name}
                  </h2>
                </div>
                {isVerifiedAccount && (
                  <span className="inline-flex items-center gap-1 px-2 py-1 rounded bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Verified
                  </span>
                )}
              </div>

              {v.dealer_slug && (
                <div className="p-3 rounded-md bg-[#F5F7FA] border border-[#E4E7EC] space-y-1.5 text-xs">
                  <div className="flex items-center gap-1.5 font-semibold text-[#0B2D6B]">
                    <Building2 className="w-3.5 h-3.5 text-[#FF6B00]" />
                    <span>{v.dealer_name}</span>
                  </div>
                  {v.dealer_address && <p className="text-[#667085]">{v.dealer_address}</p>}
                  <Link
                    href={`/dealer/${v.dealer_slug}/`}
                    className="inline-flex items-center gap-1 text-[#00A3FF] font-semibold hover:underline"
                  >
                    View Dealer Storefront <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              )}

              <VehicleContactActions
                vehicleId={v.id}
                phone={v.contact_phone}
                whatsapp={v.contact_whatsapp || v.contact_phone}
                title={v.title}
              />
            </div>

            {/* Direct Enquiry Form */}
            <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-3">
              <h3 className="text-base font-extrabold text-[#0B2D6B] font-heading">Send Enquiry to Seller</h3>
              <EnquiryForm
                targetType="vehicle"
                targetId={v.id}
                targetLabel={v.title}
                defaultName={user?.name || ""}
                defaultPhone={user?.mobile || ""}
                defaultEmail={user?.email || ""}
              />
            </div>

            {/* Safety Information */}
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-5 space-y-2 text-xs text-amber-950">
              <h3 className="font-bold flex items-center gap-1.5 text-sm text-amber-900">
                <AlertTriangle className="w-4 h-4 text-[#FF6B00]" />
                Buyer Safety Guidelines
              </h3>
              <ul className="space-y-1.5 list-disc pl-4 text-amber-900">
                <li>Inspect the vehicle physically in daylight before paying any advance.</li>
                <li>Verify original RC, engine/chassis numbers, insurance, and Form 29/30.</li>
                <li>Never transfer money to unknown accounts before checking documents.</li>
                <li><Link href="/guides/" className="underline font-semibold">Read full TN RTO inspection guide →</Link></li>
              </ul>
            </div>
          </aside>
        </div>

        {/* More Vehicles from Seller */}
        {moreFromSeller.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-xl font-extrabold text-[#0B2D6B] font-heading">
              More Vehicles from {v.dealer_name}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {moreFromSeller.map((item) => (
                <VehicleCard key={item.id} vehicle={item} />
              ))}
            </div>
          </section>
        )}

        {/* Similar Vehicles */}
        {similarVehicles.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-xl font-extrabold text-[#0B2D6B] font-heading">Similar {v.category_name}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {similarVehicles.map((item) => (
                <VehicleCard key={item.id} vehicle={item} />
              ))}
            </div>
          </section>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
