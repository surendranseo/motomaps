import React from "react";
import Link from "next/link";
import {
  Car,
  Bike,
  Gauge,
  Zap,
  Truck,
  Bus,
  BusFront,
  Tractor,
  Wheat,
  HardHat,
  ArrowRight,
  Search,
  GitCompareArrows,
  PhoneCall,
  Wrench,
  BookOpen,
  Building2,
  MapPin,
} from "lucide-react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { HeroSearchWidget } from "@/components/search/HeroSearchWidget";
import { VehicleCard } from "@/components/cards/VehicleCard";
import { DistrictCard } from "@/components/cards/DistrictCard";
import { MainCityCard } from "@/components/cards/MainCityCard";
import { DealerCard } from "@/components/cards/DealerCard";
import {
  getActiveBanners,
  getAllDistricts,
  getBlogPosts,
  getBrandsWithModels,
  getBusinessCategoriesWithCounts,
  getCategoriesWithCounts,
  getLocalitiesByDistrictSlugOrAll,
  getMainCitiesWithCounts,
  isFreeLaunchMode,
  searchBusinesses,
  searchDealers,
  searchVehicles,
} from "@/db/queries";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/db";

export const dynamic = "force-dynamic";

const CATEGORY_ICON_MAP: Record<string, React.ReactNode> = {
  cars: <Car className="w-6 h-6 text-[#0B2D6B]" />,
  bikes: <Bike className="w-6 h-6 text-[#0B2D6B]" />,
  scooters: <Gauge className="w-6 h-6 text-[#0B2D6B]" />,
  "electric-vehicles": <Zap className="w-6 h-6 text-[#FF6B00]" />,
  trucks: <Truck className="w-6 h-6 text-[#0B2D6B]" />,
  buses: <Bus className="w-6 h-6 text-[#0B2D6B]" />,
  vans: <BusFront className="w-6 h-6 text-[#0B2D6B]" />,
  "commercial-vehicles": <Truck className="w-6 h-6 text-[#0B2D6B]" />,
  tractors: <Tractor className="w-6 h-6 text-[#0B2D6B]" />,
  "agricultural-equipment": <Wheat className="w-6 h-6 text-[#0B2D6B]" />,
  "construction-equipment": <HardHat className="w-6 h-6 text-[#0B2D6B]" />,
};

export default async function HomePage() {
  const user = await getCurrentUser();
  const districts = getAllDistricts();
  const mainCities = getMainCitiesWithCounts();
  const localities = getLocalitiesByDistrictSlugOrAll();
  const categories = getCategoriesWithCounts();
  const { brands, models } = getBrandsWithModels();
  const businessCategories = getBusinessCategoriesWithCounts();
  const recentVehicles = searchVehicles({ sort: "newest", limit: 8 }).items;
  const featuredDealers = searchDealers({ featuredOnly: true }).slice(0, 6);
  const featuredBusinesses = searchBusinesses().slice(0, 6);
  const guides = getBlogPosts().slice(0, 6);
  const topBanners = getActiveBanners("homepage_top");
  const freeLaunch = isFreeLaunchMode();

  let savedIds = new Set<number>();
  if (user) {
    const rows = getDb().prepare("SELECT vehicle_id FROM saved_vehicles WHERE user_id = ?").all(user.id) as {
      vehicle_id: number;
    }[];
    savedIds = new Set(rows.map((r) => r.vehicle_id));
  }

  // Build exact 11 category showcase items from real DB counts
  const countBySlug = new Map(categories.map((c) => [c.slug, c.activeCount]));
  const showcaseCategories = [
    { name: "Cars", slug: "cars", count: countBySlug.get("cars") || 0 },
    { name: "Bikes", slug: "bikes", count: countBySlug.get("bikes") || 0 },
    { name: "Scooters", slug: "scooters", count: countBySlug.get("scooters") || 0 },
    {
      name: "Electric Vehicles",
      slug: "electric-vehicles",
      count: (countBySlug.get("electric-cars") || 0) + (countBySlug.get("electric-bikes") || 0),
    },
    { name: "Trucks", slug: "trucks", count: countBySlug.get("trucks") || 0 },
    { name: "Buses", slug: "buses", count: countBySlug.get("buses") || 0 },
    { name: "Vans", slug: "vans", count: countBySlug.get("vans") || 0 },
    { name: "Commercial Vehicles", slug: "commercial-vehicles", count: countBySlug.get("commercial-vehicles") || 0 },
    { name: "Tractors", slug: "tractors", count: countBySlug.get("tractors") || 0 },
    {
      name: "Agricultural Equipment",
      slug: "agricultural-equipment",
      count: (countBySlug.get("agricultural-vehicles") || 0) + (countBySlug.get("tractors") || 0),
    },
    { name: "Construction Equipment", slug: "construction-equipment", count: countBySlug.get("construction-equipment") || 0 },
  ];

  // 8 featured Tamil Nadu districts preview
  const highlightSlugs = [
    "chennai",
    "coimbatore",
    "madurai",
    "tiruchirappalli",
    "salem",
    "thanjavur",
    "the-nilgiris",
    "kanniyakumari",
  ];
  const districtMap = new Map(districts.map((d) => [d.slug, d]));
  const previewDistricts = highlightSlugs.map((s) => districtMap.get(s)!).filter(Boolean);

  const popularCarBrands = brands.filter((b) => b.isPopular && (b.segment === "Car" || b.segment === "Multi"));
  const popularTwoWheelerBrands = brands.filter(
    (b) => b.isPopular && (b.segment === "Two-Wheeler" || b.segment === "Multi")
  );

  const featuredBizSlugs = [
    "car-service-centres",
    "bike-service-centres",
    "car-rental",
    "spare-parts",
    "car-accessories",
    "detailing",
    "tyre-shops",
    "insurance",
    "towing",
    "ev-charging",
  ];
  const bizCatMap = new Map(businessCategories.map((b) => [b.slug, b]));
  const homeBusinessCats = featuredBizSlugs.map((s) => bizCatMap.get(s)!).filter(Boolean);

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F7FA]">
      <SiteHeader />

      <main className="flex-1">
        {topBanners.length > 0 && (
          <div className="bg-[#FF6B00] text-white text-xs py-2 px-4">
            <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
              <p className="font-semibold">
                {topBanners[0].title}
                {topBanners[0].subtitle ? ` — ${topBanners[0].subtitle}` : ""}
              </p>
              {topBanners[0].cta_label && topBanners[0].cta_url && (
                <Link href={topBanners[0].cta_url} className="underline font-bold shrink-0">
                  {topBanners[0].cta_label} →
                </Link>
              )}
            </div>
          </div>
        )}

        {/* 4.2 Hero Section */}
        <section className="relative bg-[#0B2D6B] text-white overflow-hidden">
          <div className="absolute inset-0">
            <img
              src="/vehicles/hero-banner.webp"
              alt="Cars, bikes, and commercial vehicles available on MotorMap"
              className="w-full h-full object-cover opacity-25"
            />
            <div className="absolute inset-0 bg-[#0B2D6B]/75" />
          </div>

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-16 space-y-6 sm:space-y-8">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 sm:gap-6">
              <div className="max-w-2xl space-y-3 sm:space-y-4">
                <p className="inline-flex flex-wrap items-center gap-2 text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-orange-300">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#FF6B00] shrink-0" />
                    Across all 38 districts of Tamil Nadu
                  </span>
                  {freeLaunch && (
                    <span className="px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 font-bold">
                      Free Launch Active
                    </span>
                  )}
                </p>
                <h1 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold text-white leading-tight font-heading">
                  Find the Right Vehicle. Connect with the Right Seller.
                </h1>
                <p className="text-sm sm:text-lg text-slate-200 leading-relaxed">
                  Discover cars, bikes, commercial vehicles and automotive businesses across Tamil Nadu.
                </p>
              </div>

              <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-3 shrink-0">
                <Link
                  href="/sell/"
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 sm:px-5 py-2.5 sm:py-3 rounded-md bg-white text-[#0B2D6B] hover:bg-slate-100 text-xs sm:text-sm font-semibold transition-colors"
                >
                  Sell Your Vehicle
                  <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#FF6B00]" />
                </Link>
                <Link
                  href="/register-business/"
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 sm:px-5 py-2.5 sm:py-3 rounded-md bg-[#FF6B00] hover:bg-[#E55D00] text-white text-xs sm:text-sm font-semibold transition-colors"
                >
                  Submit a Service
                  <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </Link>
              </div>
            </div>

            <div className="text-[#172033]">
              <HeroSearchWidget
                categories={categories}
                brands={brands}
                models={models}
                districts={districts}
                localities={localities}
                businessCategories={businessCategories}
              />
            </div>
          </div>
        </section>

        {/* 4.3 Browse Vehicle Categories */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0B2D6B] font-heading">
                Browse Vehicle Categories
              </h2>
              <p className="mt-1 text-sm text-[#667085]">
                From daily commuters and family cars to heavy transport, tractors, and machinery.
              </p>
            </div>
            <Link
              href="/vehicles/"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#00A3FF] hover:text-[#0B2D6B]"
            >
              View all vehicles
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3.5">
            {showcaseCategories.map((cat) => (
              <Link
                key={cat.slug}
                href={`/vehicles/${cat.slug}/`}
                className="group bg-white border border-[#E4E7EC] hover:border-[#0B2D6B] rounded-lg p-4 flex flex-col justify-between gap-3 transition-all hover:shadow-sm"
              >
                <div className="w-11 h-11 rounded-md bg-[#F5F7FA] group-hover:bg-[#0B2D6B]/5 flex items-center justify-center">
                  {CATEGORY_ICON_MAP[cat.slug] || <Car className="w-6 h-6 text-[#0B2D6B]" />}
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#0B2D6B] group-hover:text-[#FF6B00] transition-colors font-heading">
                    {cat.name}
                  </h3>
                  <p className="mt-0.5 text-xs text-[#667085] tabular-nums">
                    {cat.count} {cat.count === 1 ? "listing" : "listings"}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* 4.4 Recently Added Vehicles */}
        <section className="bg-white border-y border-[#E4E7EC] py-14">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
              <div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0B2D6B] font-heading">
                  Recently Added Vehicles
                </h2>
                <p className="mt-1 text-sm text-[#667085]">
                  Live listings submitted by individual owners and dealerships across Tamil Nadu.
                </p>
              </div>
              <Link
                href="/vehicles/"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#00A3FF] hover:text-[#0B2D6B]"
              >
                Browse all listings
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {recentVehicles.map((v) => (
                <VehicleCard key={v.id} vehicle={v} initialSaved={savedIds.has(v.id)} />
              ))}
            </div>
          </div>
        </section>

        {/* 4.5 Explore Tamil Nadu */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0B2D6B] font-heading">
                Explore Tamil Nadu
              </h2>
              <p className="mt-1 text-sm text-[#667085]">
                Discover vehicles, dealers, and service workshops in your district across all 38 official districts.
              </p>
            </div>
            <Link
              href="/districts/"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-[#0B2D6B] hover:bg-[#071E4A] text-white text-sm font-semibold transition-colors shrink-0"
            >
              Explore All Districts
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {previewDistricts.map((d) => (
              <DistrictCard key={d.id} district={d} />
            ))}
          </div>

          <div className="mt-10 pt-8 border-t border-[#E4E7EC] space-y-5">
            <div>
              <h3 className="text-xl sm:text-2xl font-extrabold text-[#0B2D6B] font-heading">
                Major Tamil Nadu Cities &amp; Hubs
              </h3>
              <p className="mt-1 text-sm text-[#667085]">
                Explore vehicles and automotive services in key towns including Hosur, Ooty, Kodaikanal, Pollachi, Kumbakonam, Nagercoil, Karaikudi, and Mamallapuram.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {mainCities.map((city) => (
                <MainCityCard key={city.slug} city={city} />
              ))}
            </div>
          </div>
        </section>

        {/* 4.6 Popular Manufacturers */}
        <section className="bg-white border-y border-[#E4E7EC] py-14">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0B2D6B] font-heading">
                Popular Manufacturers
              </h2>
              <p className="mt-1 text-sm text-[#667085]">
                Filter vehicles directly by trusted car and two-wheeler brands.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="bg-[#F5F7FA] border border-[#E4E7EC] rounded-lg p-6">
                <h3 className="text-base font-bold text-[#0B2D6B] mb-4 font-heading">Popular Car Brands</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {popularCarBrands.map((b) => (
                    <Link
                      key={b.id}
                      href={`/vehicles/cars/?brand=${b.slug}`}
                      className="px-3 py-2.5 rounded-md bg-white border border-[#E4E7EC] hover:border-[#00A3FF] text-sm font-medium text-[#172033] hover:text-[#0B2D6B] text-center transition-colors"
                    >
                      {b.name}
                    </Link>
                  ))}
                </div>
              </div>

              <div className="bg-[#F5F7FA] border border-[#E4E7EC] rounded-lg p-6">
                <h3 className="text-base font-bold text-[#0B2D6B] mb-4 font-heading">Popular Two-Wheeler Brands</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {popularTwoWheelerBrands.map((b) => (
                    <Link
                      key={b.id}
                      href={`/vehicles/bikes/?brand=${b.slug}`}
                      className="px-3 py-2.5 rounded-md bg-white border border-[#E4E7EC] hover:border-[#00A3FF] text-sm font-medium text-[#172033] hover:text-[#0B2D6B] text-center transition-colors"
                    >
                      {b.name}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4.7 Featured Dealers */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0B2D6B] font-heading">
                Featured Dealers
              </h2>
              <p className="mt-1 text-sm text-[#667085]">
                Connect with approved passenger, two-wheeler, commercial, and EV showrooms.
              </p>
            </div>
            <Link
              href="/dealers/"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#00A3FF] hover:text-[#0B2D6B]"
            >
              Browse all dealers
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {featuredDealers.map((dealer) => (
              <DealerCard key={dealer.id} dealer={dealer} />
            ))}
          </div>
        </section>

        {/* 4.8 Automotive Business Directory */}
        <section className="bg-white border-y border-[#E4E7EC] py-14">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0B2D6B] font-heading">
                  Automotive Business Directory
                </h2>
                <p className="mt-1 text-sm text-[#667085]">
                  Service centres, rentals, spare parts suppliers, detailing studios, tyre shops, towing, and EV charging hubs.
                </p>
              </div>
              <Link
                href="/businesses/"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#00A3FF] hover:text-[#0B2D6B]"
              >
                Explore business directory
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3.5">
              {homeBusinessCats.map((bc) => (
                <Link
                  key={bc.id}
                  href={`/businesses/${bc.slug}/`}
                  className="bg-[#F5F7FA] hover:bg-white border border-[#E4E7EC] hover:border-[#0B2D6B] rounded-lg p-4 transition-all flex flex-col justify-between gap-2"
                >
                  <div className="flex items-center justify-between">
                    <Wrench className="w-4 h-4 text-[#FF6B00]" />
                    <span className="text-xs font-semibold text-[#667085] tabular-nums">{bc.activeCount}</span>
                  </div>
                  <span className="text-sm font-bold text-[#0B2D6B] font-heading">{bc.name}</span>
                </Link>
              ))}
            </div>

            {featuredBusinesses.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                {featuredBusinesses.slice(0, 6).map((b) => (
                  <Link
                    key={b.id}
                    href={`/business/${b.slug}/`}
                    className="p-4 rounded-lg border border-[#E4E7EC] hover:border-[#00A3FF] bg-[#F5F7FA] flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#FF6B00]">{b.categoryName}</p>
                      <p className="text-sm font-bold text-[#0B2D6B] truncate">{b.name}</p>
                      <p className="text-xs text-[#667085]">{b.districtName}</p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#0B2D6B] shrink-0" />
                  </Link>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* 4.9 How MotorMap Works */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0B2D6B] font-heading">
              How MotorMap Works
            </h2>
            <p className="mt-2 text-sm text-[#667085]">
              A straightforward platform built for vehicle buyers, individual owners, dealers, and service workshops.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                step: "1. Find",
                icon: <Search className="w-6 h-6 text-[#FF6B00]" />,
                title: "Search by District & Category",
                text: "Filter cars, bikes, commercial fleets, tractors, or local service centres across all 38 districts and localities of Tamil Nadu.",
              },
              {
                step: "2. Compare",
                icon: <GitCompareArrows className="w-6 h-6 text-[#00A3FF]" />,
                title: "Review Real Specifications",
                text: "Inspect full technical specs, photos, seller type, verification status, and showroom inventory before deciding.",
              },
              {
                step: "3. Connect",
                icon: <PhoneCall className="w-6 h-6 text-[#0B2D6B]" />,
                title: "Contact Sellers Directly",
                text: "Call, WhatsApp, or send an enquiry directly to the owner or dealership with zero middleman delivery lock-ins.",
              },
            ].map((item) => (
              <div key={item.step} className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-11 h-11 rounded-md bg-[#F5F7FA] flex items-center justify-center">
                    {item.icon}
                  </div>
                  <span className="text-xs font-bold uppercase tracking-wider text-[#667085]">{item.step}</span>
                </div>
                <h3 className="text-lg font-bold text-[#0B2D6B] font-heading">{item.title}</h3>
                <p className="text-sm text-[#667085] leading-relaxed">{item.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 4.10 Seller CTA & 4.11 Business CTA */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-14">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-[#0B2D6B] text-white rounded-lg p-8 flex flex-col justify-between gap-6">
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-orange-300">Individual Owners &amp; Fleet Sellers</p>
                <h2 className="text-2xl font-extrabold text-white font-heading">
                  Ready to Sell Your Vehicle?
                </h2>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Create a structured listing with clear specifications and photos in minutes, and connect directly with local buyers across Tamil Nadu.
                </p>
              </div>
              <div>
                <Link
                  href="/sell/"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-md bg-[#FF6B00] hover:bg-[#E55D00] text-white text-sm font-semibold transition-colors"
                >
                  List Your Vehicle
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            <div className="bg-white border border-[#E4E7EC] rounded-lg p-8 flex flex-col justify-between gap-6">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#00A3FF]">
                  <Building2 className="w-4 h-4" />
                  Dealers &amp; Automotive Services
                </div>
                <h2 className="text-2xl font-extrabold text-[#0B2D6B] font-heading">
                  Grow Your Automotive Business with MotorMap
                </h2>
                <p className="text-sm text-[#667085] leading-relaxed">
                  Register your dealership, repair garage, rental fleet, detailing studio, or spare parts store to reach vehicle owners in your district.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link
                  href="/register-business/"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-md bg-[#FF6B00] hover:bg-[#E55D00] text-white text-sm font-semibold transition-colors"
                >
                  Register Your Business
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/pricing/"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-md border border-[#E4E7EC] hover:border-[#0B2D6B] text-[#0B2D6B] text-sm font-semibold transition-colors"
                >
                  View Plans
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* 4.12 Buying and Selling Guides */}
        <section className="bg-white border-t border-[#E4E7EC] py-14">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
              <div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0B2D6B] font-heading">
                  Buying &amp; Selling Guides
                </h2>
                <p className="mt-1 text-sm text-[#667085]">
                  Practical checklists for document verification, ownership transfer, maintenance, and dealer evaluation.
                </p>
              </div>
              <Link
                href="/guides/"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#00A3FF] hover:text-[#0B2D6B]"
              >
                All buying guides
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {guides.map((g) => (
                <Link
                  key={g.id}
                  href={`/blog/${g.slug}/`}
                  className="group bg-[#F5F7FA] hover:bg-white border border-[#E4E7EC] hover:border-[#0B2D6B] rounded-lg p-5 flex flex-col justify-between gap-3 transition-all"
                >
                  <div className="space-y-2">
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-[#FF6B00]">
                      <BookOpen className="w-3.5 h-3.5" />
                      {g.category}
                    </span>
                    <h3 className="text-base font-bold text-[#0B2D6B] group-hover:text-[#00A3FF] transition-colors font-heading">
                      {g.title}
                    </h3>
                    <p className="text-xs text-[#667085] line-clamp-2 leading-relaxed">{g.excerpt}</p>
                  </div>
                  <span className="text-xs font-semibold text-[#0B2D6B] inline-flex items-center gap-1">
                    Read guide <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
