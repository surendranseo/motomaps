import React from "react";
import type { Metadata } from "next";
import { Mail, MapPin, Clock } from "lucide-react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SupportContactForm } from "@/components/common/SupportContactForm";

export const metadata: Metadata = {
  title: "Contact MotorMap Support",
  description: "Contact MotorMap for vehicle listing support, dealer onboarding, business directory requests, and safety reporting.",
};

export default function ContactPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F5F7FA]">
      <SiteHeader />
      <main className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <div>
          <h1 className="text-3xl font-extrabold text-[#0B2D6B] font-heading">Contact MotorMap</h1>
          <p className="text-sm text-[#667085] mt-1">
            Reach our support desk for listing assistance, dealer accounts, billing, or listing reports.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          <div className="lg:col-span-2">
            <SupportContactForm />
          </div>
          <aside className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-4 text-sm">
            <h2 className="text-lg font-bold text-[#0B2D6B] font-heading">Support Channels</h2>
            <div className="space-y-3 text-xs text-[#667085]">
              <p className="flex items-start gap-2">
                <Mail className="w-4 h-4 text-[#FF6B00] shrink-0 mt-0.5" />
                <span>support@motormap.in</span>
              </p>
              <p className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#0B2D6B] shrink-0 mt-0.5" />
                <span>Tamil Nadu Operations Desk, Chennai &amp; Coimbatore</span>
              </p>
              <p className="flex items-start gap-2">
                <Clock className="w-4 h-4 text-[#00A3FF] shrink-0 mt-0.5" />
                <span>Monday to Saturday, 9:30 AM – 6:30 PM IST</span>
              </p>
            </div>
          </aside>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
