import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";

export const metadata: Metadata = {
  title: "Frequently Asked Questions (FAQs)",
  description: "Answers on MotorMap vehicle listings, packages, payments, dealer accounts, safety guidelines, and moderation.",
};

const FAQ_GROUPS = [
  {
    category: "Vehicle Listings",
    items: [
      {
        q: "Does MotorMap handle vehicle payments or delivery?",
        a: "No. MotorMap connects buyers directly with individual sellers and dealerships. Buyers inspect vehicles in person and complete payment and RTO transfer directly with the seller.",
      },
      {
        q: "What vehicle types can I list on MotorMap?",
        a: "Cars, bikes, scooters, electric cars, electric bikes, commercial vehicles, trucks, buses, vans, tractors, agricultural vehicles, construction equipment, heavy machinery, and specialty vehicles.",
      },
      {
        q: "How long does listing approval take?",
        a: "Submitted listings enter our moderation queue and are reviewed to check photo quality, accurate categorization, and compliance with listing rules.",
      },
    ],
  },
  {
    category: "Accounts, Dealers & Businesses",
    items: [
      {
        q: "What account types are available?",
        a: "Buyers, Individual Sellers, Vehicle Dealers, and Automotive Business Owners.",
      },
      {
        q: "How do dealers get a Verified Dealer badge?",
        a: "Dealers submit showroom details, address, and registration information. Only accounts verified by MotorMap administrators display the Verified Dealer indicator.",
      },
      {
        q: "How do I register or claim an automotive service business?",
        a: "Visit Register Your Business (/register-business/) or sign up as an Automotive Business Owner to submit your garage, rental, detailing, spare parts, or EV charging profile.",
      },
    ],
  },
  {
    category: "Payments, Packages & Safety",
    items: [
      {
        q: "Are there free listing options?",
        a: "Yes. Individual sellers can publish a Standard Individual Listing, and automotive businesses can create a Basic Business Directory listing at zero listing fee.",
      },
      {
        q: "How does MotorMap protect private vehicle documents?",
        a: "Sensitive owner documents and personal IDs are never displayed publicly on listing pages. Buyers and sellers verify original RC, insurance, and Form 29/30 directly during in-person inspection.",
      },
    ],
  },
];

export default function FaqsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F5F7FA]">
      <SiteHeader />
      <main className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <div>
          <h1 className="text-3xl font-extrabold text-[#0B2D6B] font-heading">Frequently Asked Questions</h1>
          <p className="text-sm text-[#667085] mt-1">
            Answers covering listings, accounts, packages, dealer verification, safety, and moderation.
          </p>
        </div>

        <div className="space-y-8">
          {FAQ_GROUPS.map((grp) => (
            <section key={grp.category} className="space-y-3">
              <h2 className="text-lg font-extrabold text-[#0B2D6B] font-heading">{grp.category}</h2>
              <div className="space-y-3">
                {grp.items.map((item) => (
                  <details key={item.q} className="bg-white border border-[#E4E7EC] rounded-lg p-5 group">
                    <summary className="font-bold text-sm text-[#0B2D6B] cursor-pointer list-none flex items-center justify-between gap-4">
                      <span>{item.q}</span>
                      <span className="text-[#FF6B00] text-lg font-normal">+</span>
                    </summary>
                    <p className="mt-3 text-sm text-[#667085] leading-relaxed">{item.a}</p>
                  </details>
                ))}
              </div>
            </section>
          ))}
        </div>

        <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-sm text-[#172033]">Still have a question for our team?</p>
          <Link href="/contact/" className="px-4 py-2 rounded-md bg-[#0B2D6B] text-white text-sm font-semibold">
            Contact Support
          </Link>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
