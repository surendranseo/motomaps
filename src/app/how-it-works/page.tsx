import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Search, Car, Building2, Wrench, ArrowRight } from "lucide-react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";

export const metadata: Metadata = {
  title: "How MotorMap Works — For Buyers, Sellers, Dealers & Businesses",
  description:
    "Step-by-step overview of buying vehicles, listing vehicles for sale, running a dealer showroom, and promoting automotive services on MotorMap.",
};

export default function HowItWorksPage() {
  const sections = [
    {
      icon: <Search className="w-6 h-6 text-[#00A3FF]" />,
      title: "For Buyers",
      cta: { label: "Browse Vehicles", href: "/vehicles/" },
      steps: [
        "Choose your Tamil Nadu district, locality, and vehicle category—from hatchbacks and commuter bikes to trucks and tractors.",
        "Apply category-specific filters like fuel type, transmission, engine CC, load capacity, or tractor horsepower.",
        "Compare seller-provided details, verify dealer verification badges, save favourites, and contact sellers directly via call, WhatsApp, or enquiry.",
      ],
    },
    {
      icon: <Car className="w-6 h-6 text-[#FF6B00]" />,
      title: "For Individual Sellers",
      cta: { label: "List Your Vehicle", href: "/sell/" },
      steps: [
        "Complete our 13-step guided listing form with vehicle specs, clear photographs, and honest condition details.",
        "Save drafts anytime and choose either a free Standard Listing or a Featured Boost package for top search placement.",
        "Submit for moderation review, manage your listing status (Pause, Renew, Mark Sold), and receive buyer leads in your Seller Dashboard.",
      ],
    },
    {
      icon: <Building2 className="w-6 h-6 text-[#0B2D6B]" />,
      title: "For Vehicle Dealers",
      cta: { label: "View Dealer Plans", href: "/pricing/" },
      steps: [
        "Register a Dealer account and configure your public showroom profile with brands, hours, address, and services.",
        "Upload multiple vehicles within your active subscription quota, adjust prices inline, and assign sales staff with custom permissions.",
        "Track real views, phone reveals, WhatsApp clicks, and lead statuses inside your Dealer Dashboard.",
      ],
    },
    {
      icon: <Wrench className="w-6 h-6 text-emerald-600" />,
      title: "For Automotive Businesses",
      cta: { label: "Register Your Business", href: "/register-business/" },
      steps: [
        "Submit or claim your profile under car/bike servicing, rentals, spare parts, detailing, tyres, towing, or EV charging.",
        "Once approved by our team, showcase your services, photo gallery, working hours, and district location.",
        "Upgrade to Featured Partner placement to appear first on district landing pages and service category searches.",
      ],
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F7FA]">
      <SiteHeader />
      <main className="flex-1">
        <section className="bg-[#0B2D6B] text-white py-12">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white font-heading">How MotorMap Works</h1>
            <p className="text-sm sm:text-base text-slate-200 max-w-2xl">
              Find. List. Connect. Understand how each participant uses MotorMap across Tamil Nadu.
            </p>
          </div>
        </section>

        <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-2 gap-6">
          {sections.map((s) => (
            <div key={s.title} className="bg-white border border-[#E4E7EC] rounded-lg p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-lg bg-[#F5F7FA] flex items-center justify-center">
                  {s.icon}
                </div>
                <h2 className="text-xl font-extrabold text-[#0B2D6B] font-heading">{s.title}</h2>
                <ol className="space-y-2.5 text-sm text-[#667085] list-decimal pl-5">
                  {s.steps.map((st) => (
                    <li key={st} className="leading-relaxed">{st}</li>
                  ))}
                </ol>
              </div>
              <div>
                <Link
                  href={s.cta.href}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-md bg-[#0B2D6B] hover:bg-[#071E4A] text-white text-sm font-semibold"
                >
                  {s.cta.label}
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          ))}
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
