import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MapPin, Clock, Globe, Phone, ShieldCheck, CheckCircle2, ExternalLink } from "lucide-react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { getBusinessBySlug } from "@/db/queries";
import { EnquiryForm } from "@/components/common/EnquiryModalOrForm";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const biz = getBusinessBySlug(slug);
  if (!biz) return { title: "Business Not Found" };
  return {
    title: `${biz.name} — ${biz.category_name} in ${biz.district_name}`,
    description: biz.description,
  };
}

export default async function BusinessProfilePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const biz = getBusinessBySlug(slug);
  if (!biz) notFound();
  const user = await getCurrentUser();

  const mapQuery = encodeURIComponent(`${biz.name}, ${biz.address || biz.district_name}, Tamil Nadu`);

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F7FA]">
      <SiteHeader currentDistrictSlug={biz.district_slug} />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <nav className="text-xs text-[#667085] flex flex-wrap items-center gap-1.5">
          <Link href="/" className="hover:text-[#0B2D6B]">Home</Link>
          <span>/</span>
          <Link href="/businesses/" className="hover:text-[#0B2D6B]">Businesses</Link>
          <span>/</span>
          <Link href={`/businesses/${biz.category_slug}/`} className="hover:text-[#0B2D6B]">{biz.category_name}</Link>
          <span>/</span>
          <span className="text-[#0B2D6B] font-semibold">{biz.name}</span>
        </nav>

        <div className="bg-white border border-[#E4E7EC] rounded-lg overflow-hidden">
          <div className="h-36 sm:h-52 bg-[#0B2D6B] relative">
            {biz.cover_url && (
              <img src={biz.cover_url} alt={biz.name} className="w-full h-full object-cover opacity-55" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B2D6B]/85 to-transparent" />
          </div>

          <div className="px-4 pb-5 pt-0 sm:p-6 flex flex-col md:flex-row md:items-end justify-between gap-5 relative">
            <div className="flex flex-col sm:flex-row sm:items-end gap-3 sm:gap-4">
              <div className="-mt-9 sm:-mt-16 w-16 h-16 sm:w-20 sm:h-20 rounded-lg bg-white border-2 border-[#E4E7EC] shadow p-2 flex items-center justify-center shrink-0 relative z-10">
                <img src={biz.logo_url || "/brand/logo-icon.svg"} alt={biz.name} className="w-full h-full object-contain" />
              </div>
              <div className="pt-1 sm:pt-0">
                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                  <span className="px-2 py-0.5 rounded bg-[#0B2D6B] text-white text-xs font-semibold">
                    {biz.category_name}
                  </span>
                  {biz.is_featured === 1 && (
                    <span className="px-2 py-0.5 rounded bg-[#FF6B00] text-white text-xs font-semibold">
                      Featured Partner
                    </span>
                  )}
                  {biz.is_verified === 1 && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      Verified
                    </span>
                  )}
                </div>
                <h1 className="text-xl sm:text-3xl font-extrabold text-[#0B2D6B] font-heading mt-1.5">{biz.name}</h1>
                <p className="text-xs sm:text-sm text-[#667085] flex items-center gap-1.5 mt-0.5">
                  <MapPin className="w-4 h-4 text-[#FF6B00] shrink-0" />
                  {biz.locality_name ? `${biz.locality_name}, ` : ""}
                  {biz.district_name} ({biz.district_tamil})
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2.5 shrink-0">
              <a
                href={`tel:+91${biz.phone.slice(-10)}`}
                className="inline-flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2.5 rounded-md bg-[#0B2D6B] hover:bg-[#071E4A] text-white text-xs sm:text-sm font-semibold"
              >
                <Phone className="w-4 h-4 shrink-0" />
                <span>+91 {biz.phone.slice(-10)}</span>
              </a>
              <a
                href={`https://wa.me/91${(biz.whatsapp || biz.phone).slice(-10)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2.5 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold"
              >
                WhatsApp
              </a>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-4">
              <h2 className="text-lg font-extrabold text-[#0B2D6B] font-heading">About Business</h2>
              <p className="text-sm text-[#172033] leading-relaxed">{biz.description}</p>

              {biz.services.length > 0 && (
                <div className="pt-2">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[#667085] mb-3">
                    Services Offered
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {biz.services.map((srv: string) => (
                      <div key={srv} className="flex items-center gap-2 text-sm text-[#172033]">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span>{srv}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {biz.gallery.length > 0 && (
              <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-3">
                <h2 className="text-lg font-extrabold text-[#0B2D6B] font-heading">Photo Gallery</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {biz.gallery.map((img: string, idx: number) => (
                    <img
                      key={idx}
                      src={img}
                      alt={`${biz.name} gallery ${idx + 1}`}
                      className="aspect-[4/3] w-full object-cover rounded-md border border-[#E4E7EC]"
                    />
                  ))}
                </div>
              </div>
            )}

            <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-extrabold text-[#0B2D6B] font-heading">Location &amp; Directions</h2>
                <a
                  href={`https://www.openstreetmap.org/search?query=${mapQuery}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#00A3FF] hover:underline"
                >
                  Open in Map <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
              <p className="text-sm text-[#667085]">{biz.address || `${biz.district_name}, Tamil Nadu`}</p>
            </div>
          </div>

          <aside className="space-y-5">
            <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-3">
              <h3 className="text-base font-extrabold text-[#0B2D6B] font-heading">Contact &amp; Hours</h3>
              <div className="space-y-2.5 text-xs text-[#667085]">
                <p className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-[#FF6B00] shrink-0 mt-0.5" />
                  <span>{biz.address}</span>
                </p>
                <p className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#0B2D6B] shrink-0" />
                  <span>{biz.working_hours}</span>
                </p>
                {biz.website && (
                  <p className="flex items-center gap-2">
                    <Globe className="w-4 h-4 text-[#00A3FF] shrink-0" />
                    <a href={biz.website} target="_blank" rel="noopener noreferrer" className="text-[#00A3FF] hover:underline truncate">
                      {biz.website}
                    </a>
                  </p>
                )}
              </div>
            </div>

            <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-3">
              <h3 className="text-base font-extrabold text-[#0B2D6B] font-heading">Send Service Enquiry</h3>
              <EnquiryForm
                targetType="business"
                targetId={biz.id}
                targetLabel={biz.name}
                defaultName={user?.name || ""}
                defaultPhone={user?.mobile || ""}
                defaultEmail={user?.email || ""}
              />
            </div>

            {biz.claim_status === "unclaimed" && (
              <div className="bg-[#F5F7FA] border border-[#E4E7EC] rounded-lg p-4 text-xs space-y-2">
                <p className="font-bold text-[#0B2D6B]">Is this your business?</p>
                <p className="text-[#667085]">Claim this profile to manage services, hours, and respond to enquiries.</p>
                <Link href="/register-business/" className="inline-block font-semibold text-[#FF6B00] hover:underline">
                  Claim Profile →
                </Link>
              </div>
            )}
          </aside>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
