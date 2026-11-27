import React from "react";
import Link from "next/link";
import { MotorMapLogo } from "@/components/brand/MotorMapLogo";
import { getSiteSettings } from "@/db/queries";

export function SiteFooter() {
  const settings = getSiteSettings();

  return (
    <footer className="bg-[#0B2D6B] text-white mt-auto border-t border-[#16408C]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 sm:gap-10">
          {/* Brand Column */}
          <div className="lg:col-span-2 space-y-4">
            <Link href="/" className="inline-block">
              <MotorMapLogo variant="dark" className="h-12 sm:h-14 w-auto" />
            </Link>
            <p className="text-sm text-slate-300 max-w-sm leading-relaxed">
              MotorMap is Tamil Nadu&apos;s vehicle marketplace and automotive business discovery directory. Find cars, bikes, commercial fleets, tractors, dealerships, and verified workshops across all 38 districts.
            </p>
            <div className="text-xs text-slate-400 space-y-1">
              <p>Domain: https://motormap.in/</p>
              <p>Support: {settings.support_email || "support@motormap.in"} · Tamil Nadu, India</p>
            </div>

            {/* Social Media Links */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              {[
                { label: "Facebook", href: settings.facebook_url || "https://facebook.com/motormapin" },
                { label: "Instagram", href: settings.instagram_url || "https://instagram.com/motormapin" },
                { label: "YouTube", href: settings.youtube_url || "https://youtube.com/@motormapin" },
                { label: "LinkedIn", href: settings.linkedin_url || "https://linkedin.com/company/motormapin" },
              ].map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-2.5 py-1 rounded bg-white/10 hover:bg-[#FF6B00] text-xs font-medium text-white transition-colors"
                >
                  {s.label}
                </a>
              ))}
            </div>
          </div>

          {/* Mobile Collapsible / Desktop Expanded Columns */}
          <details open className="group md:open">
            <summary className="list-none flex items-center justify-between text-sm font-semibold uppercase tracking-wider text-white mb-3 sm:mb-4 font-sans cursor-pointer md:cursor-default">
              <span>Marketplace</span>
              <span className="md:hidden text-[#FF6B00]">+</span>
            </summary>
            <ul className="space-y-2.5 text-sm text-slate-300">
              <li><Link href="/vehicles/" className="hover:text-white transition-colors">Buy vehicles</Link></li>
              <li><Link href="/sell/" className="hover:text-[#FF6B00] transition-colors font-medium">Sell vehicles</Link></li>
              <li><Link href="/dealers/" className="hover:text-white transition-colors">Find dealers</Link></li>
              <li><Link href="/businesses/" className="hover:text-white transition-colors">Automotive businesses</Link></li>
              <li><Link href="/districts/" className="hover:text-white transition-colors">Explore Tamil Nadu districts</Link></li>
            </ul>
          </details>

          <details open className="group md:open">
            <summary className="list-none flex items-center justify-between text-sm font-semibold uppercase tracking-wider text-white mb-3 sm:mb-4 font-sans cursor-pointer md:cursor-default">
              <span>Company &amp; Help</span>
              <span className="md:hidden text-[#FF6B00]">+</span>
            </summary>
            <ul className="space-y-2.5 text-sm text-slate-300">
              <li><Link href="/about/" className="hover:text-white transition-colors">About MotorMap</Link></li>
              <li><Link href="/how-it-works/" className="hover:text-white transition-colors">How it works</Link></li>
              <li><Link href="/pricing/" className="hover:text-white transition-colors">Free Launch &amp; Plans</Link></li>
              <li><Link href="/contact/" className="hover:text-white transition-colors">Contact</Link></li>
              <li><Link href="/faqs/" className="hover:text-white transition-colors">FAQs</Link></li>
              <li><Link href="/guides/" className="hover:text-white transition-colors">Buying guides</Link></li>
              <li><Link href="/blog/" className="hover:text-white transition-colors">Blog</Link></li>
            </ul>
          </details>

          <details open className="group md:open">
            <summary className="list-none flex items-center justify-between text-sm font-semibold uppercase tracking-wider text-white mb-3 sm:mb-4 font-sans cursor-pointer md:cursor-default">
              <span>Policies &amp; Rules</span>
              <span className="md:hidden text-[#FF6B00]">+</span>
            </summary>
            <ul className="space-y-2.5 text-sm text-slate-300">
              <li><Link href="/terms/" className="hover:text-white transition-colors">Terms &amp; Conditions</Link></li>
              <li><Link href="/privacy-policy/" className="hover:text-white transition-colors">Privacy Policy</Link></li>
              <li><Link href="/listing-rules/" className="hover:text-white transition-colors">Listing Rules</Link></li>
              <li><Link href="/seller-guidelines/" className="hover:text-white transition-colors">Seller Guidelines</Link></li>
              <li><Link href="/refund-policy/" className="hover:text-white transition-colors">Refund Policy</Link></li>
              <li><Link href="/cookie-policy/" className="hover:text-white transition-colors">Cookie Policy</Link></li>
            </ul>
          </details>
        </div>

        {/* Popular Tamil Nadu Districts Quick Row */}
        <div className="mt-10 pt-8 border-t border-white/15">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
            Major Tamil Nadu Districts
          </p>
          <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-300">
            {[
              ["chennai", "Chennai"],
              ["coimbatore", "Coimbatore"],
              ["madurai", "Madurai"],
              ["tiruchirappalli", "Tiruchirappalli"],
              ["salem", "Salem"],
              ["erode", "Erode"],
              ["tiruppur", "Tiruppur"],
              ["thanjavur", "Thanjavur"],
              ["vellore", "Vellore"],
              ["thoothukudi", "Thoothukudi"],
              ["tirunelveli", "Tirunelveli"],
              ["the-nilgiris", "The Nilgiris"],
            ].map(([slug, label]) => (
              <Link key={slug} href={`/districts/${slug}/`} className="hover:text-white transition-colors">
                {label}
              </Link>
            ))}
            <Link href="/districts/" className="text-[#FF6B00] hover:underline font-medium">
              All 38 Districts →
            </Link>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} MotorMap (motormap.in). All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-4">
            <span>Vehicle Marketplace &amp; Automotive Business Directory · Tamil Nadu</span>
            <Link href="/admin/login/" className="text-slate-400 hover:text-white underline-offset-2 hover:underline">
              Admin Portal
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
