import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Check, ArrowRight, Sparkles } from "lucide-react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { getPackages, isFreeLaunchMode } from "@/db/queries";
import { formatINR } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Free Tamil Nadu Launch & Future Packages",
  description:
    "List vehicles, register dealerships, and promote automotive businesses for free during the MotorMap Tamil Nadu launch.",
};

export default function PricingPage() {
  const freeLaunch = isFreeLaunchMode();
  const allPackages = getPackages();
  const sellerPkgs = allPackages.filter((p) => p.target_role === "seller");
  const dealerPkgs = allPackages.filter((p) => p.target_role === "dealer");
  const bizPkgs = allPackages.filter((p) => p.target_role === "business");

  const groups = [
    { title: "Individual Vehicle Listing Plans", subtitle: "Post cars, bikes, commercial vehicles, and machinery across Tamil Nadu.", items: sellerPkgs, ctaHref: "/sell/" },
    { title: "Dealer Showroom Plans", subtitle: "Multi-vehicle inventory tools, lead tracking, and showroom visibility.", items: dealerPkgs, ctaHref: "/register/?role=business" },
    { title: "Automotive Business & Service Plans", subtitle: "Get discovered on Tamil Nadu district and service category pages.", items: bizPkgs, ctaHref: "/register-business/" },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F7FA]">
      <SiteHeader />

      <main className="flex-1">
        <section className="bg-[#0B2D6B] text-white py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
            {freeLaunch && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FF6B00] text-white text-xs font-bold">
                <Sparkles className="w-3.5 h-3.5" />
                Free Tamil Nadu Launch Active — ₹0 Platform Fees
              </span>
            )}
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white font-heading">
              {freeLaunch ? "Free Launch Across Tamil Nadu" : "Transparent Packages & Plans"}
            </h1>
            <p className="text-sm sm:text-base text-slate-200 max-w-2xl">
              {freeLaunch
                ? "During our launch phase, individual vehicle listings, dealer inventory management, and automotive service profiles are 100% free across all 38 districts. Paid upgrades below are inactive until after the launch period."
                : "Live pricing loaded directly from MotorMap platform plans. GST (18%) applies at checkout on paid packages."}
            </p>
          </div>
        </section>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
          {freeLaunch && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <h2 className="text-lg font-extrabold text-emerald-900 font-heading">
                  Everything Included Free During Launch
                </h2>
                <p className="text-sm text-emerald-800">
                  Submit individual vehicles, register dealerships with full inventory, and list garages, service centres, or rental fleets with zero payment gates.
                </p>
              </div>
              <div className="flex flex-wrap gap-2.5 shrink-0">
                <Link href="/sell/" className="px-4 py-2.5 rounded-md bg-[#FF6B00] hover:bg-[#E55D00] text-white text-sm font-semibold">
                  List Vehicle Free
                </Link>
                <Link href="/register-business/" className="px-4 py-2.5 rounded-md bg-[#0B2D6B] hover:bg-[#071E4A] text-white text-sm font-semibold">
                  Register Business Free
                </Link>
              </div>
            </div>
          )}

          {groups.map((grp) => (
            <section key={grp.title} className="space-y-5">
              <div>
                <h2 className="text-2xl font-extrabold text-[#0B2D6B] font-heading">{grp.title}</h2>
                <p className="text-sm text-[#667085]">{grp.subtitle}</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {grp.items.map((p) => (
                  <div
                    key={p.id}
                    className={`bg-white rounded-lg p-6 flex flex-col justify-between gap-6 border ${
                      p.isPopular ? "border-[#FF6B00] ring-1 ring-[#FF6B00]" : "border-[#E4E7EC]"
                    }`}
                  >
                    <div className="space-y-4">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-lg font-bold text-[#0B2D6B] font-heading">{p.name}</h3>
                        {freeLaunch && p.price_inr > 0 ? (
                          <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold uppercase">
                            Free at Launch
                          </span>
                        ) : p.isPopular ? (
                          <span className="px-2 py-0.5 rounded bg-[#FF6B00] text-white text-[10px] font-bold uppercase">
                            Popular
                          </span>
                        ) : null}
                      </div>
                      <div>
                        <p className="text-3xl font-extrabold text-[#172033] tabular-nums font-heading">
                          {freeLaunch ? (
                            <>
                              ₹0
                              {p.price_inr > 0 && (
                                <span className="ml-2 text-sm font-normal line-through text-[#667085]">
                                  {formatINR(p.price_inr)}
                                </span>
                              )}
                            </>
                          ) : p.price_inr === 0 ? (
                            "Free"
                          ) : (
                            formatINR(p.price_inr)
                          )}
                        </p>
                        <p className="text-xs text-[#667085] mt-0.5">
                          Valid for {p.duration_days} days · Up to {p.listing_limit} {p.listing_limit === 1 ? "listing" : "listings"}
                          {freeLaunch && p.price_inr > 0 ? " · Future paid tier (inactive now)" : ""}
                        </p>
                      </div>
                      <p className="text-xs text-[#667085] leading-relaxed">{p.description}</p>
                      <ul className="space-y-2 pt-2 border-t border-[#E4E7EC]">
                        {p.features.map((f: string) => (
                          <li key={f} className="flex items-start gap-2 text-xs text-[#172033]">
                            <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                            <span>{f}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <Link
                      href={grp.ctaHref}
                      className={`w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-md text-sm font-semibold transition-colors ${
                        p.isPopular
                          ? "bg-[#FF6B00] hover:bg-[#E55D00] text-white"
                          : "bg-[#0B2D6B] hover:bg-[#071E4A] text-white"
                      }`}
                    >
                      {freeLaunch ? "Start Free" : "Get Started"}
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
