import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck, ArrowRight, BookOpen } from "lucide-react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { getBlogPosts } from "@/db/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Safety & Vehicle Buying Guides — Tamil Nadu",
  description: "Practical guides on buying used cars, selling two-wheelers, TN RTO ownership transfer, and avoiding marketplace fraud.",
};

export default function GuidesPage() {
  const posts = getBlogPosts();

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F7FA]">
      <SiteHeader />
      <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12 space-y-10">
        <div className="space-y-2">
          <h1 className="text-3xl font-extrabold text-[#0B2D6B] font-heading">Safety &amp; Buying Guides</h1>
          <p className="text-sm text-[#667085] max-w-2xl">
            Essential checks for buyers and sellers across Tamil Nadu before inspecting, paying for, or transferring any vehicle.
          </p>
        </div>

        <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 sm:p-8 space-y-4">
          <h2 className="text-xl font-extrabold text-[#0B2D6B] flex items-center gap-2 font-heading">
            <ShieldCheck className="w-5 h-5 text-emerald-600" />
            Core Marketplace Safety Rules
          </h2>
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-[#172033]">
            {[
              "Always inspect the vehicle physically during daylight before paying any deposit.",
              "Match engine and chassis numbers stamped on the vehicle with the original Registration Certificate (RC).",
              "Verify seller government ID against the RC owner name or dealership authorization.",
              "Confirm hypothecation clearance (Form 35 + bank NOC) if the vehicle was previously financed.",
              "Check pending traffic e-challans and fitness/insurance status on official Parivahan portals.",
              "Meet at public locations or verified showroom premises; never share OTPs or banking PINs.",
            ].map((tip) => (
              <li key={tip} className="p-3 rounded-md bg-[#F5F7FA] border border-[#E4E7EC]">
                {tip}
              </li>
            ))}
          </ul>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {posts.map((p) => (
            <Link
              key={p.id}
              href={`/blog/${p.slug}/`}
              className="bg-white border border-[#E4E7EC] hover:border-[#0B2D6B] rounded-lg p-5 flex flex-col justify-between gap-4 transition-colors"
            >
              <div className="space-y-2">
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase text-[#FF6B00]">
                  <BookOpen className="w-3.5 h-3.5" />
                  {p.category}
                </span>
                <h3 className="text-base font-bold text-[#0B2D6B] font-heading">{p.title}</h3>
                <p className="text-xs text-[#667085] leading-relaxed">{p.excerpt}</p>
              </div>
              <span className="text-xs font-semibold text-[#00A3FF] inline-flex items-center gap-1">
                Read full guide <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </Link>
          ))}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
