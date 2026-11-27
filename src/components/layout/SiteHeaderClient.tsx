"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { MapPin, Menu, X, User, LogOut, LayoutDashboard, PlusCircle, ChevronDown } from "lucide-react";
import { MotorMapLogo } from "@/components/brand/MotorMapLogo";
import type { SessionUser } from "@/lib/auth";

interface SiteHeaderClientProps {
  user: SessionUser | null;
  districts: { name: string; tamilName: string; slug: string }[];
  currentDistrictSlug?: string;
}

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/vehicles/", label: "Buy Vehicles" },
  { href: "/dealers/", label: "Dealers" },
  { href: "/businesses/", label: "Businesses" },
  { href: "/districts/", label: "Explore Tamil Nadu" },
  { href: "/how-it-works/", label: "How It Works" },
];

export function SiteHeaderClient({ user, districts, currentDistrictSlug }: SiteHeaderClientProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  const dashboardHref =
    user?.role === "admin"
      ? "/admin/"
      : user?.role === "business"
        ? "/dashboard/business/"
        : user
          ? "/dashboard/"
          : "/login/";

  function handleDistrictChange(slug: string) {
    if (!slug) {
      router.push("/districts/");
      return;
    }
    router.push(`/districts/${slug}/`);
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setAccountMenuOpen(false);
    router.push("/");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-[#E4E7EC]">
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-3">
          {/* Left: Logo + Nav */}
          <div className="flex items-center gap-3 xl:gap-4 shrink-0">
            <Link href="/" className="shrink-0 flex items-center" aria-label="MotorMap Home">
              <MotorMapLogo variant="compact" className="h-8 w-auto" />
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center gap-0.5" aria-label="Primary Navigation">
              {NAV_LINKS.map((item) => {
                const active = item.href === "/" ? pathname === "/" : pathname?.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`px-2 xl:px-2.5 py-1.5 text-[13px] font-medium rounded-md transition-colors whitespace-nowrap ${
                      active
                        ? "text-[#0B2D6B] bg-[#F5F7FA] font-semibold"
                        : "text-[#172033] hover:text-[#0B2D6B] hover:bg-[#F5F7FA]"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Right: Location + Auth + List Vehicle CTA */}
          <div className="hidden lg:flex items-center gap-2 shrink-0">
            <div className="relative flex items-center shrink-0">
              <MapPin className="w-3.5 h-3.5 text-[#FF6B00] absolute left-2 pointer-events-none" />
              <select
                aria-label="Select Tamil Nadu District"
                value={currentDistrictSlug || ""}
                onChange={(e) => handleDistrictChange(e.target.value)}
                className="pl-6 pr-5 py-1.5 text-xs font-medium text-[#172033] bg-[#F5F7FA] border border-[#E4E7EC] rounded-md focus:outline-none focus:border-[#00A3FF] w-[132px] xl:w-[148px] truncate"
              >
                <option value="">All Tamil Nadu</option>
                {districts.map((d) => (
                  <option key={d.slug} value={d.slug}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>

            {user ? (
              <div className="relative shrink-0">
                <button
                  type="button"
                  onClick={() => setAccountMenuOpen((o) => !o)}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-[#E4E7EC] text-xs font-medium text-[#0B2D6B] hover:bg-[#F5F7FA] whitespace-nowrap"
                >
                  <User className="w-3.5 h-3.5 shrink-0" />
                  <span className="max-w-[85px] truncate">{user.name.split(" ")[0]}</span>
                  <ChevronDown className="w-3 h-3 shrink-0" />
                </button>
                {accountMenuOpen && (
                  <div className="absolute right-0 mt-2 w-52 bg-white border border-[#E4E7EC] rounded-lg shadow-lg py-1.5 z-50">
                    <div className="px-3.5 py-2 border-b border-[#E4E7EC]">
                      <p className="text-xs font-semibold text-[#0B2D6B] truncate">{user.name}</p>
                      <p className="text-[11px] uppercase tracking-wider text-[#667085]">{user.role}</p>
                    </div>
                    <Link
                      href={dashboardHref}
                      onClick={() => setAccountMenuOpen(false)}
                      className="flex items-center gap-2 px-3.5 py-2 text-sm text-[#172033] hover:bg-[#F5F7FA]"
                    >
                      <LayoutDashboard className="w-4 h-4 text-[#0B2D6B]" />
                      Dashboard
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2 px-3.5 py-2 text-sm text-red-600 hover:bg-red-50 text-left"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-1.5 shrink-0">
                <Link
                  href="/login/"
                  className="px-2.5 py-1.5 text-xs xl:text-sm font-medium text-[#0B2D6B] hover:text-[#00A3FF] transition-colors whitespace-nowrap"
                >
                  Login
                </Link>
                <Link
                  href="/register/"
                  className="px-2.5 py-1.5 text-xs xl:text-sm font-medium text-[#172033] border border-[#E4E7EC] rounded-md hover:border-[#0B2D6B] transition-colors whitespace-nowrap"
                >
                  Register
                </Link>
              </div>
            )}

            <Link
              href="/sell/"
              className="inline-flex items-center gap-1.5 px-3 xl:px-4 py-2 rounded-md bg-[#FF6B00] hover:bg-[#E55D00] text-white text-xs xl:text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <PlusCircle className="w-4 h-4" />
              List Your Vehicle
            </Link>
          </div>

          {/* Mobile Controls */}
          <div className="flex lg:hidden items-center gap-1.5 shrink-0">
            <Link
              href="/submit/"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-[#FF6B00] hover:bg-[#E55D00] text-white text-xs font-semibold whitespace-nowrap"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>List / Post</span>
            </Link>
            <Link
              href={user ? dashboardHref : "/login/"}
              aria-label="Account"
              className="p-2 rounded-md border border-[#E4E7EC] text-[#0B2D6B]"
            >
              <User className="w-4 h-4" />
            </Link>
            <button
              type="button"
              aria-label="Toggle Menu"
              onClick={() => setMobileOpen((o) => !o)}
              className="p-2 rounded-md border border-[#E4E7EC] text-[#0B2D6B]"
            >
              {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#E4E7EC] bg-white px-4 py-4 space-y-4 shadow-lg">
          <div className="relative">
            <MapPin className="w-4 h-4 text-[#FF6B00] absolute left-3 top-3 pointer-events-none" />
            <select
              aria-label="Mobile District Selector"
              value={currentDistrictSlug || ""}
              onChange={(e) => {
                setMobileOpen(false);
                handleDistrictChange(e.target.value);
              }}
              className="w-full pl-9 pr-4 py-2 text-sm font-medium bg-[#F5F7FA] border border-[#E4E7EC] rounded-md"
            >
              <option value="">All Tamil Nadu Districts</option>
              {districts.map((d) => (
                <option key={d.slug} value={d.slug}>
                  {d.name} ({d.tamilName})
                </option>
              ))}
            </select>
          </div>

          <nav className="grid grid-cols-2 gap-1.5">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2.5 rounded-md text-xs sm:text-sm font-medium text-[#172033] bg-[#F5F7FA]/60 hover:bg-[#F5F7FA]"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="pt-2 border-t border-[#E4E7EC] flex flex-col gap-2">
            <div className="grid grid-cols-2 gap-2">
              <Link
                href="/sell/"
                onClick={() => setMobileOpen(false)}
                className="text-center py-2.5 px-2 rounded-md bg-[#FF6B00] text-white text-xs font-semibold"
              >
                List Your Vehicle
              </Link>
              <Link
                href="/register-business/"
                onClick={() => setMobileOpen(false)}
                className="text-center py-2.5 px-2 rounded-md bg-[#0B2D6B] text-white text-xs font-semibold"
              >
                Submit a Service
              </Link>
            </div>
            {user ? (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  href={dashboardHref}
                  onClick={() => setMobileOpen(false)}
                  className="text-center py-2 rounded-md border border-[#E4E7EC] text-sm font-medium text-[#0B2D6B]"
                >
                  Dashboard
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="text-center py-2 rounded-md border border-red-200 text-sm font-medium text-red-600"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  href="/login/"
                  onClick={() => setMobileOpen(false)}
                  className="text-center py-2 rounded-md border border-[#E4E7EC] text-sm font-medium text-[#0B2D6B]"
                >
                  Login
                </Link>
                <Link
                  href="/register/"
                  onClick={() => setMobileOpen(false)}
                  className="text-center py-2 rounded-md border border-[#0B2D6B] text-sm font-medium text-[#0B2D6B]"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
