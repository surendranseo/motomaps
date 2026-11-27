import React from "react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";

export function LegalPageLayout({
  title,
  updated = "November 2026",
  sections,
}: {
  title: string;
  updated?: string;
  sections: { heading: string; body: string }[];
}) {
  return (
    <div className="min-h-screen flex flex-col bg-[#F5F7FA]">
      <SiteHeader />
      <main className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12 space-y-6">
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 text-xs text-amber-900">
          <strong>Pre-Launch Legal Review Notice:</strong> This policy framework is structured for MotorMap (motormap.in) and must be reviewed and approved by legal counsel prior to commercial launch.
        </div>
        <article className="bg-white border border-[#E4E7EC] rounded-lg p-6 sm:p-10 space-y-6">
          <div className="border-b border-[#E4E7EC] pb-4">
            <h1 className="text-3xl font-extrabold text-[#0B2D6B] font-heading">{title}</h1>
            <p className="text-xs text-[#667085] mt-1">Last updated: {updated} · Applies to motormap.in</p>
          </div>
          <div className="space-y-6">
            {sections.map((s) => (
              <section key={s.heading} className="space-y-2">
                <h2 className="text-lg font-bold text-[#0B2D6B] font-heading">{s.heading}</h2>
                <p className="text-sm text-[#172033] leading-relaxed whitespace-pre-line">{s.body}</p>
              </section>
            ))}
          </div>
        </article>
      </main>
      <SiteFooter />
    </div>
  );
}
