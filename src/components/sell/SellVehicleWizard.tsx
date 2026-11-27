"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Upload,
  Trash2,
  Star,
  MoveLeft,
  MoveRight,
  Save,
  CreditCard,
  ShieldCheck,
} from "lucide-react";
import { formatINR } from "@/lib/format";

interface SellWizardProps {
  categories: { id: number; name: string; slug: string; categoryGroup: string }[];
  brands: { id: number; name: string; slug: string; segment: string }[];
  models: { id: number; brandId: number; categorySlug: string; name: string }[];
  districts: { id: number; name: string; tamilName: string; slug: string }[];
  localities: { id: number; districtId: number; name: string }[];
  packages: {
    id: number;
    name: string;
    slug: string;
    target_role: string;
    price_inr: number;
    duration_days: number;
    description: string;
    features: string[];
    isPopular: boolean;
  }[];
  user: { id: number; name: string; email: string | null; mobile: string | null; role: string } | null;
  freeLaunch?: boolean;
}

const STEPS = [
  "Category",
  "Manufacturer",
  "Model & Variant",
  "Specifications",
  "Price",
  "Photographs",
  "Description",
  "District & Locality",
  "Seller Details",
  "Package",
  "Preview",
  "Payment",
  "Submit",
];

const SEGMENT_BY_CATEGORY: Record<string, string> = {
  cars: "Car",
  "electric-cars": "Car",
  bikes: "Two-Wheeler",
  scooters: "Two-Wheeler",
  "electric-bikes": "Two-Wheeler",
  "commercial-vehicles": "Commercial",
  trucks: "Commercial",
  buses: "Commercial",
  vans: "Commercial",
  tractors: "Tractor",
  "agricultural-vehicles": "Tractor",
  "construction-equipment": "Construction",
  "heavy-machinery": "Construction",
};

export function SellVehicleWizard({
  categories,
  brands,
  models,
  districts,
  localities,
  packages,
  user: initialUser,
  freeLaunch = true,
}: SellWizardProps) {
  const [step, setStep] = useState(1);
  const [user, setUser] = useState(initialUser);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const initialCatSlug = categories[0]?.slug || "cars";
  const initialSegment = SEGMENT_BY_CATEGORY[initialCatSlug];
  const initialBrand =
    (initialSegment ? brands.find((b) => b.segment === initialSegment) : undefined) || brands[0];

  // Listing fields
  const [categorySlug, setCategorySlug] = useState(initialCatSlug);
  const [brandId, setBrandId] = useState<number>(initialBrand?.id || 1);
  const [modelName, setModelName] = useState("");
  const [variant, setVariant] = useState("");
  const [year, setYear] = useState(2022);
  const [kmDriven, setKmDriven] = useState("25000");
  const [fuelType, setFuelType] = useState("Petrol");
  const [transmission, setTransmission] = useState("Manual");
  const [bodyType, setBodyType] = useState("Hatchback");
  const [ownershipCount, setOwnershipCount] = useState(1);
  const [conditionType, setConditionType] = useState<"used" | "new">("used");
  const [engineCc, setEngineCc] = useState("");
  const [loadCapacityKg, setLoadCapacityKg] = useState("");
  const [horsepower, setHorsepower] = useState("");
  const [rtoCode, setRtoCode] = useState("TN-37");
  const [insuranceValidUntil, setInsuranceValidUntil] = useState("2027-06-30");
  const [priceInr, setPriceInr] = useState("");
  const [negotiable, setNegotiable] = useState(true);
  const [images, setImages] = useState<string[]>([]);
  const [description, setDescription] = useState("");
  const [districtId, setDistrictId] = useState<number>(
    districts.find((d) => d.slug === "coimbatore")?.id || districts[0]?.id || 1
  );
  const [localityId, setLocalityId] = useState<string>("");
  const [contactName, setContactName] = useState(initialUser?.name || "");
  const [contactPhone, setContactPhone] = useState(initialUser?.mobile || "");
  const [contactWhatsapp, setContactWhatsapp] = useState(initialUser?.mobile || "");

  const sellerPackages = useMemo(
    () => packages.filter((p) => p.target_role === "seller"),
    [packages]
  );
  const [packageId, setPackageId] = useState<number>(sellerPackages[0]?.id || packages[0]?.id || 1);
  const [paymentMethod, setPaymentMethod] = useState<"UPI" | "Card" | "NetBanking">("UPI");

  // Inline quick auth when anonymous visitor reaches Step 9
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");

  // Submission / draft state
  const [savedDraftMsg, setSavedDraftMsg] = useState("");
  const [createdVehicle, setCreatedVehicle] = useState<{
    id: number;
    referenceCode: string;
    slug: string;
    invoiceNumber?: string;
  } | null>(null);

  const selectedCategory = categories.find((c) => c.slug === categorySlug);
  const selectedBrand = brands.find((b) => b.id === brandId);
  const selectedDistrict = districts.find((d) => d.id === districtId);
  const selectedPackage = sellerPackages.find((p) => p.id === packageId) || sellerPackages[0];

  const availableModels = useMemo(() => {
    const list = models.filter((m) => m.brandId === brandId);
    return list;
  }, [models, brandId]);

  const availableLocalities = useMemo(
    () => localities.filter((l) => l.districtId === districtId),
    [localities, districtId]
  );

  const isBikeCat = ["bikes", "scooters", "electric-bikes"].includes(categorySlug);
  const isCommercialCat = ["commercial-vehicles", "trucks", "buses", "vans"].includes(categorySlug);
  const isTractorCat = ["tractors", "agricultural-vehicles"].includes(categorySlug);

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setError("");
    if (!user) {
      setError("Please sign in on Step 9 or log in first to upload vehicle images to the server.");
      return;
    }

    setBusy(true);
    try {
      const uploaded: string[] = [];
      for (const file of Array.from(files)) {
        if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
          setError("Only JPG, PNG, or WebP photos are allowed.");
          continue;
        }
        if (file.size > 6 * 1024 * 1024) {
          setError("Each image must be under 6 MB.");
          continue;
        }
        const fd = new FormData();
        fd.append("file", file);
        fd.append("folder", "vehicles");
        const res = await fetch("/api/upload/", { method: "POST", body: fd });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || "Upload failed");
        } else if (data.filePath) {
          uploaded.push(data.filePath);
        }
      }
      if (uploaded.length > 0) {
        setImages((prev) => [...prev, ...uploaded].slice(0, 15));
      }
    } finally {
      setBusy(false);
    }
  }

  function moveImage(index: number, dir: -1 | 1) {
    const target = index + dir;
    if (target < 0 || target >= images.length) return;
    const copy = [...images];
    [copy[index], copy[target]] = [copy[target], copy[index]];
    setImages(copy);
  }

  function makeMainImage(index: number) {
    if (index === 0) return;
    const copy = [...images];
    const [picked] = copy.splice(index, 1);
    copy.unshift(picked);
    setImages(copy);
  }

  function validateStep(currentStep: number): string {
    if (currentStep === 1 && !categorySlug) return "Select a vehicle category.";
    if (currentStep === 2 && !brandId) return "Select a manufacturer.";
    if (currentStep === 3 && !modelName.trim()) return "Enter or select a vehicle model.";
    if (currentStep === 4 && (!year || year < 1980 || year > 2027)) return "Enter a valid manufacturing year.";
    if (currentStep === 5 && (!priceInr || Number(priceInr) <= 0)) return "Enter a valid asking price in INR.";
    if (currentStep === 7 && description.trim().length < 15) return "Please write at least 15 characters describing the vehicle.";
    if (currentStep === 8 && !districtId) return "Select a Tamil Nadu district.";
    if (currentStep === 9) {
      if (!user) return "Please sign in or register below to continue submitting your listing.";
      if (!contactName.trim() || contactPhone.replace(/[^0-9]/g, "").length < 10) {
        return "Enter a valid contact name and 10-digit mobile number.";
      }
    }
    return "";
  }

  function goNext() {
    const err = validateStep(step);
    if (err) {
      setError(err);
      return;
    }
    setError("");
    setStep((s) => Math.min(13, s + 1));
  }

  async function handleQuickAuth(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const res = await fetch("/api/auth/login/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: authEmail || contactPhone, password: authPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Sign in failed. Please register & verify your email first.");
        return;
      }
      setUser(data.user);
      if (!contactName && data.user.name) setContactName(data.user.name);
      if (!contactPhone && data.user.mobile) setContactPhone(data.user.mobile);
    } finally {
      setBusy(false);
    }
  }

  async function saveDraftToServer() {
    setError("");
    setSavedDraftMsg("");
    try {
      localStorage.setItem(
        "motormap_sell_draft",
        JSON.stringify({
          categorySlug,
          brandId,
          modelName,
          variant,
          year,
          priceInr,
          description,
          districtId,
        })
      );
      if (!user) {
        setSavedDraftMsg("Draft saved in this browser. Sign in on Step 9 to sync to your account.");
        return;
      }
      setBusy(true);
      const res = await fetch("/api/vehicles/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          isDraft: true,
          categorySlug,
          brandId,
          modelName: modelName || "Draft Model",
          variant,
          year,
          priceInr: Number(priceInr || 0),
          negotiable,
          kmDriven: kmDriven ? Number(kmDriven) : null,
          fuelType,
          transmission,
          bodyType,
          ownershipCount,
          conditionType,
          engineCc: engineCc ? Number(engineCc) : null,
          loadCapacityKg: loadCapacityKg ? Number(loadCapacityKg) : null,
          horsepower: horsepower ? Number(horsepower) : null,
          rtoCode,
          insuranceValidUntil,
          description: description || "Draft listing saved by seller.",
          districtId,
          localityId: localityId ? Number(localityId) : null,
          contactName: contactName || user.name,
          contactPhone: contactPhone || user.mobile || "9840000000",
          contactWhatsapp: contactWhatsapp || contactPhone,
          packageId,
          images,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setSavedDraftMsg(`Draft ${data.referenceCode} saved to your dashboard.`);
      } else {
        setError(data.error || "Could not save draft.");
      }
    } finally {
      setBusy(false);
    }
  }

  async function submitFinalListing() {
    setError("");
    setBusy(true);
    try {
      const res = await fetch("/api/vehicles/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          isDraft: false,
          categorySlug,
          brandId,
          modelName,
          variant,
          year,
          priceInr: Number(priceInr),
          negotiable,
          kmDriven: kmDriven ? Number(kmDriven) : null,
          fuelType,
          transmission,
          bodyType,
          ownershipCount,
          conditionType,
          engineCc: engineCc ? Number(engineCc) : null,
          loadCapacityKg: loadCapacityKg ? Number(loadCapacityKg) : null,
          horsepower: horsepower ? Number(horsepower) : null,
          rtoCode,
          insuranceValidUntil,
          description,
          districtId,
          localityId: localityId ? Number(localityId) : null,
          contactName,
          contactPhone,
          contactWhatsapp: contactWhatsapp || contactPhone,
          packageId,
          images,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Listing submission failed.");
        return;
      }

      let invoiceNumber: string | undefined;
      if (!freeLaunch && selectedPackage && selectedPackage.price_inr > 0 && data.requiresPayment) {
        const payRes = await fetch("/api/payments/checkout/", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            targetType: "vehicle_listing",
            targetId: data.id,
            packageId: selectedPackage.id,
            paymentMethod,
          }),
        });
        const payData = await payRes.json();
        if (!payRes.ok) {
          setError(payData.error || "Payment failed.");
          return;
        }
        invoiceNumber = payData.invoiceNumber;
      }

      setCreatedVehicle({
        id: data.id,
        referenceCode: data.referenceCode,
        slug: data.slug,
        invoiceNumber,
      });
      setStep(13);
    } finally {
      setBusy(false);
    }
  }

  const effectivePrice = freeLaunch ? 0 : selectedPackage?.price_inr || 0;
  const gstAmount = effectivePrice > 0 ? Math.round(effectivePrice * 0.18) : 0;
  const totalPayable = effectivePrice + gstAmount;

  return (
    <div className="space-y-6">
      {/* Progress Indicator */}
      <div className="bg-white border border-[#E4E7EC] rounded-lg p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-[#0B2D6B]">
            Step {step} of 13: {STEPS[step - 1]}
          </span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={saveDraftToServer}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#00A3FF] hover:underline cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              Save Draft
            </button>
            <span className="font-semibold text-[#667085] tabular-nums">{Math.round((step / 13) * 100)}%</span>
          </div>
        </div>
        <div className="w-full h-2 bg-[#F5F7FA] rounded-full overflow-hidden">
          <div
            className="h-full bg-[#FF6B00] transition-all duration-300"
            style={{ width: `${(step / 13) * 100}%` }}
          />
        </div>
        <div className="hidden lg:grid grid-cols-13 gap-1 pt-1">
          {STEPS.map((label, idx) => {
            const num = idx + 1;
            const active = num === step;
            const done = num < step;
            return (
              <button
                key={label}
                type="button"
                disabled={num > step || step === 13}
                onClick={() => num < step && setStep(num)}
                className={`text-[10px] py-1 px-1 rounded text-center truncate cursor-pointer disabled:cursor-default ${
                  active
                    ? "bg-[#0B2D6B] text-white font-bold"
                    : done
                      ? "bg-emerald-50 text-emerald-700 font-semibold"
                      : "text-[#667085]"
                }`}
                title={label}
              >
                {num}. {label}
              </button>
            );
          })}
        </div>
      </div>

      {savedDraftMsg && (
        <div className="p-3 rounded-md bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-medium">
          {savedDraftMsg}
        </div>
      )}
      {error && (
        <div className="p-3 rounded-md bg-red-50 border border-red-200 text-xs text-red-700 font-medium">{error}</div>
      )}

      {/* Main Step Body */}
      <div className="bg-white border border-[#E4E7EC] rounded-lg p-4 sm:p-8 space-y-5 sm:space-y-6">
        {/* Step 1: Select Category */}
        {step === 1 && (
          <div className="space-y-4">
            <h2 className="text-lg sm:text-xl font-extrabold text-[#0B2D6B] font-heading">1. Select Vehicle Category</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 sm:gap-3">
              {categories.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    setCategorySlug(c.slug);
                    const seg = SEGMENT_BY_CATEGORY[c.slug];
                    if (seg) {
                      const match = brands.find((b) => b.segment === seg);
                      if (match) {
                        setBrandId(match.id);
                        setModelName("");
                      }
                    }
                  }}
                  className={`p-3 sm:p-3.5 rounded-md border text-left transition-colors cursor-pointer min-h-[72px] flex flex-col justify-between ${
                    categorySlug === c.slug
                      ? "bg-[#0B2D6B] text-white border-[#0B2D6B]"
                      : "bg-[#F5F7FA] text-[#172033] border-[#E4E7EC] hover:border-[#0B2D6B]"
                  }`}
                >
                  <p className="text-xs sm:text-sm font-bold leading-snug">{c.name}</p>
                  <p className={`text-[10px] sm:text-[11px] mt-1 ${categorySlug === c.slug ? "text-slate-200" : "text-[#667085]"}`}>
                    {c.categoryGroup}
                  </p>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 2: Select Manufacturer */}
        {step === 2 && (
          <div className="space-y-4">
            <h2 className="text-xl font-extrabold text-[#0B2D6B] font-heading">2. Select Manufacturer / Brand</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
              {[...brands]
                .sort((a, b) => {
                  const targetSeg = SEGMENT_BY_CATEGORY[categorySlug];
                  const aMatch = targetSeg && a.segment === targetSeg ? 0 : 1;
                  const bMatch = targetSeg && b.segment === targetSeg ? 0 : 1;
                  return aMatch - bMatch;
                })
                .map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => {
                    setBrandId(b.id);
                    setModelName("");
                  }}
                  className={`p-3 rounded-md border text-sm font-semibold text-left transition-colors cursor-pointer ${
                    brandId === b.id
                      ? "bg-[#0B2D6B] text-white border-[#0B2D6B]"
                      : "bg-[#F5F7FA] text-[#172033] border-[#E4E7EC] hover:border-[#0B2D6B]"
                  }`}
                >
                  <span className="block">{b.name}</span>
                  <span className={`text-[10px] font-normal ${brandId === b.id ? "text-slate-200" : "text-[#667085]"}`}>{b.segment}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 3: Select Model & Variant */}
        {step === 3 && (
          <div className="space-y-4">
            <h2 className="text-xl font-extrabold text-[#0B2D6B] font-heading">
              3. Select Model &amp; Variant ({selectedBrand?.name})
            </h2>
            {availableModels.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {availableModels.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setModelName(m.name)}
                    className={`px-3.5 py-2 rounded-md border text-xs font-semibold cursor-pointer ${
                      modelName === m.name
                        ? "bg-[#0B2D6B] text-white border-[#0B2D6B]"
                        : "bg-[#F5F7FA] text-[#172033] border-[#E4E7EC]"
                    }`}
                  >
                    {m.name}
                  </button>
                ))}
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div>
                <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">Model Name *</label>
                <input
                  type="text"
                  value={modelName}
                  onChange={(e) => setModelName(e.target.value)}
                  placeholder="e.g. Swift, Classic 350, Dost Strong"
                  className="w-full px-3 py-2.5 text-sm border border-[#E4E7EC] rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">Variant / Trim</label>
                <input
                  type="text"
                  value={variant}
                  onChange={(e) => setVariant(e.target.value)}
                  placeholder="e.g. ZXI Plus AMT, ABS, 57 HP"
                  className="w-full px-3 py-2.5 text-sm border border-[#E4E7EC] rounded-md"
                />
              </div>
            </div>
          </div>
        )}

        {/* Step 4: Enter Specifications */}
        {step === 4 && (
          <div className="space-y-4">
            <h2 className="text-xl font-extrabold text-[#0B2D6B] font-heading">4. Vehicle Specifications</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">Manufacturing Year *</label>
                <input
                  type="number"
                  value={year}
                  onChange={(e) => setYear(Number(e.target.value))}
                  min={1980}
                  max={2027}
                  className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">
                  {isTractorCat ? "Engine Hours" : "Kilometres Driven"}
                </label>
                <input
                  type="number"
                  value={kmDriven}
                  onChange={(e) => setKmDriven(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">Condition *</label>
                <select
                  value={conditionType}
                  onChange={(e) => setConditionType(e.target.value as "used" | "new")}
                  className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md bg-white"
                >
                  <option value="used">Used</option>
                  <option value="new">New</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">Fuel Type *</label>
                <select
                  value={fuelType}
                  onChange={(e) => setFuelType(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md bg-white"
                >
                  <option>Petrol</option>
                  <option>Diesel</option>
                  <option>Electric</option>
                  <option>CNG</option>
                  <option>Hybrid</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">Transmission</label>
                <select
                  value={transmission}
                  onChange={(e) => setTransmission(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md bg-white"
                >
                  <option>Manual</option>
                  <option>Automatic</option>
                  <option>CVT</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">Ownership Count</label>
                <select
                  value={ownershipCount}
                  onChange={(e) => setOwnershipCount(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md bg-white"
                >
                  <option value={1}>1st Owner</option>
                  <option value={2}>2nd Owner</option>
                  <option value={3}>3rd Owner+</option>
                </select>
              </div>

              {!isBikeCat && !isTractorCat && (
                <div>
                  <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">Body Type</label>
                  <input
                    type="text"
                    value={bodyType}
                    onChange={(e) => setBodyType(e.target.value)}
                    placeholder="e.g. SUV, Sedan, Tipper"
                    className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md"
                  />
                </div>
              )}
              {isBikeCat && (
                <div>
                  <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">Engine Capacity (cc)</label>
                  <input
                    type="number"
                    value={engineCc}
                    onChange={(e) => setEngineCc(e.target.value)}
                    placeholder="e.g. 349"
                    className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md"
                  />
                </div>
              )}
              {isCommercialCat && (
                <div>
                  <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">Load Capacity (kg)</label>
                  <input
                    type="number"
                    value={loadCapacityKg}
                    onChange={(e) => setLoadCapacityKg(e.target.value)}
                    placeholder="e.g. 1500"
                    className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md"
                  />
                </div>
              )}
              {isTractorCat && (
                <div>
                  <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">Horsepower (HP)</label>
                  <input
                    type="number"
                    value={horsepower}
                    onChange={(e) => setHorsepower(e.target.value)}
                    placeholder="e.g. 57"
                    className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md"
                  />
                </div>
              )}
              <div>
                <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">TN RTO Code (optional)</label>
                <input
                  type="text"
                  value={rtoCode}
                  onChange={(e) => setRtoCode(e.target.value)}
                  placeholder="e.g. TN-37"
                  className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md"
                />
              </div>
            </div>
          </div>
        )}

        {/* Step 5: Enter Price */}
        {step === 5 && (
          <div className="space-y-4 max-w-md">
            <h2 className="text-xl font-extrabold text-[#0B2D6B] font-heading">5. Set Your Asking Price</h2>
            <div>
              <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">Expected Price (INR ₹) *</label>
              <input
                type="number"
                value={priceInr}
                onChange={(e) => setPriceInr(e.target.value)}
                placeholder="e.g. 675000"
                className="w-full px-3 py-2.5 text-base font-bold border border-[#E4E7EC] rounded-md"
              />
              {Number(priceInr) > 0 && (
                <p className="text-xs text-[#00A3FF] font-semibold mt-1">Display price: {formatINR(Number(priceInr))}</p>
              )}
            </div>
            <label className="flex items-center gap-2 text-sm text-[#172033]">
              <input
                type="checkbox"
                checked={negotiable}
                onChange={(e) => setNegotiable(e.target.checked)}
                className="rounded"
              />
              Price is negotiable with serious buyers
            </label>
          </div>
        )}

        {/* Step 6: Upload Photographs */}
        {step === 6 && (
          <div className="space-y-4">
            <h2 className="text-xl font-extrabold text-[#0B2D6B] font-heading">6. Upload Vehicle Photographs</h2>
            <p className="text-xs text-[#667085]">
              Upload real photos of the vehicle (front, rear, sides, interior, odometer). First image is the main listing photo.
            </p>

            <label className="flex flex-col items-center justify-center border-2 border-dashed border-[#E4E7EC] hover:border-[#0B2D6B] rounded-lg p-8 bg-[#F5F7FA] cursor-pointer text-center gap-2">
              <Upload className="w-8 h-8 text-[#FF6B00]" />
              <span className="text-sm font-semibold text-[#0B2D6B]">
                {busy ? "Uploading & optimizing WebP..." : "Click to select JPG, PNG, or WebP photos (max 6 MB each)"}
              </span>
              <input type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={handleFileUpload} className="hidden" />
            </label>

            {!user && (
              <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 p-3 rounded">
                You are browsing as a guest. You can upload photos right after signing in on Step 9 (or <Link href="/login/" className="underline font-semibold">login now</Link>).
              </p>
            )}

            {images.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {images.map((img, idx) => (
                  <div key={img + idx} className="border border-[#E4E7EC] rounded-lg overflow-hidden bg-white">
                    <div className="relative aspect-[4/3]">
                      <img src={img} alt={`Vehicle photo ${idx + 1}`} className="w-full h-full object-cover" />
                      {idx === 0 && (
                        <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-[#FF6B00] text-white text-[10px] font-bold">
                          Main Photo
                        </span>
                      )}
                    </div>
                    <div className="p-2 flex items-center justify-between gap-1 bg-[#F5F7FA]">
                      <div className="flex items-center gap-1">
                        <button type="button" onClick={() => moveImage(idx, -1)} className="p-1 rounded border bg-white cursor-pointer" title="Move left">
                          <MoveLeft className="w-3 h-3" />
                        </button>
                        <button type="button" onClick={() => moveImage(idx, 1)} className="p-1 rounded border bg-white cursor-pointer" title="Move right">
                          <MoveRight className="w-3 h-3" />
                        </button>
                      </div>
                      <div className="flex items-center gap-1">
                        {idx !== 0 && (
                          <button type="button" onClick={() => makeMainImage(idx)} className="p-1 rounded border bg-white text-[#0B2D6B] cursor-pointer" title="Set as main">
                            <Star className="w-3 h-3" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setImages((prev) => prev.filter((_, i) => i !== idx))}
                          className="p-1 rounded border bg-white text-red-600 cursor-pointer"
                          title="Delete photo"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Step 7: Add Vehicle Description */}
        {step === 7 && (
          <div className="space-y-4">
            <h2 className="text-xl font-extrabold text-[#0B2D6B] font-heading">7. Describe Your Vehicle</h2>
            <textarea
              rows={5}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Include service history, tyre condition, accessories, reason for selling, and inspection availability..."
              className="w-full px-3 py-2.5 text-sm border border-[#E4E7EC] rounded-md"
            />
            <div className="max-w-xs">
              <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">Insurance Valid Until (optional)</label>
              <input
                type="date"
                value={insuranceValidUntil}
                onChange={(e) => setInsuranceValidUntil(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md"
              />
            </div>
          </div>
        )}

        {/* Step 8: Select District & Locality */}
        {step === 8 && (
          <div className="space-y-4 max-w-lg">
            <h2 className="text-xl font-extrabold text-[#0B2D6B] font-heading">8. Select District &amp; Locality</h2>
            <div>
              <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">Tamil Nadu District *</label>
              <select
                value={districtId}
                onChange={(e) => {
                  setDistrictId(Number(e.target.value));
                  setLocalityId("");
                }}
                className="w-full px-3 py-2.5 text-sm border border-[#E4E7EC] rounded-md bg-white"
              >
                {districts.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} ({d.tamilName})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">Town / City / Locality</label>
              <select
                value={localityId}
                onChange={(e) => setLocalityId(e.target.value)}
                className="w-full px-3 py-2.5 text-sm border border-[#E4E7EC] rounded-md bg-white"
              >
                <option value="">Select locality (optional)</option>
                {availableLocalities.map((l) => (
                  <option key={l.id} value={l.id}>{l.name}</option>
                ))}
              </select>
            </div>
          </div>
        )}

        {/* Step 9: Seller Details + Quick Sign-in if Anonymous */}
        {step === 9 && (
          <div className="space-y-6">
            <h2 className="text-xl font-extrabold text-[#0B2D6B] font-heading">9. Seller Contact Details</h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">Contact Name *</label>
                <input
                  type="text"
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">Mobile Number *</label>
                <input
                  type="tel"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">WhatsApp Number</label>
                <input
                  type="tel"
                  value={contactWhatsapp}
                  onChange={(e) => setContactWhatsapp(e.target.value)}
                  placeholder="Same as mobile if blank"
                  className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md"
                />
              </div>
            </div>

            {user ? (
              <div className="p-3.5 rounded-md bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                Signed in as <strong>{user.name}</strong> ({user.role}).
              </div>
            ) : (
              <div className="p-5 rounded-lg bg-[#F5F7FA] border border-[#E4E7EC] space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-bold text-[#0B2D6B]">
                    Sign in or create an account to submit &amp; manage this listing
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setAuthMode("login")}
                      className={`px-3 py-1 rounded text-xs font-semibold cursor-pointer ${authMode === "login" ? "bg-[#0B2D6B] text-white" : "bg-white border"}`}
                    >
                      Sign In
                    </button>
                    <Link
                      href="/register/?next=/sell/"
                      className="px-3 py-1 rounded text-xs font-semibold bg-[#FF6B00] text-white hover:bg-[#E55D00]"
                    >
                      Register Free
                    </Link>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                  <div>
                    <label className="block text-xs font-medium text-[#667085] mb-1">Email</label>
                    <input
                      type="email"
                      value={authEmail}
                      onChange={(e) => setAuthEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full px-3 py-2 text-sm bg-white border border-[#E4E7EC] rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#667085] mb-1">Password</label>
                    <input
                      type="password"
                      value={authPassword}
                      onChange={(e) => setAuthPassword(e.target.value)}
                      placeholder="Min 8 chars"
                      className="w-full px-3 py-2 text-sm bg-white border border-[#E4E7EC] rounded-md"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleQuickAuth}
                    disabled={busy}
                    className="py-2 px-4 rounded-md bg-[#0B2D6B] text-white text-sm font-semibold cursor-pointer"
                  >
                    {authMode === "login" ? "Sign In" : "Create Seller Account"}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Step 10: Select Listing Package */}
        {step === 10 && (
          <div className="space-y-4">
            <h2 className="text-xl font-extrabold text-[#0B2D6B] font-heading">10. Choose Listing Package</h2>
            {freeLaunch && (
              <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 font-medium">
                Free Tamil Nadu Launch Active — All vehicle listings cost ₹0 during launch with full visibility and no upfront fee.
              </div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {sellerPackages.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPackageId(p.id)}
                  className={`p-5 rounded-lg border text-left flex flex-col justify-between gap-3 cursor-pointer ${
                    packageId === p.id
                      ? "border-[#FF6B00] bg-orange-50/40 ring-1 ring-[#FF6B00]"
                      : "border-[#E4E7EC] bg-white hover:border-[#0B2D6B]"
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-base font-bold text-[#0B2D6B] font-heading">{p.name}</span>
                      {freeLaunch && p.price_inr > 0 ? (
                        <span className="px-2 py-0.5 rounded bg-emerald-600 text-white text-[10px] font-bold">Free Launch</span>
                      ) : p.isPopular ? (
                        <span className="px-2 py-0.5 rounded bg-[#FF6B00] text-white text-[10px] font-bold">Popular</span>
                      ) : null}
                    </div>
                    <p className="text-2xl font-extrabold text-[#172033] tabular-nums">
                      {freeLaunch ? (
                        <>
                          ₹0
                          {p.price_inr > 0 && (
                            <span className="ml-2 text-xs font-normal line-through text-[#667085]">{formatINR(p.price_inr)}</span>
                          )}
                        </>
                      ) : p.price_inr === 0 ? (
                        "Free"
                      ) : (
                        formatINR(p.price_inr)
                      )}
                    </p>
                    <p className="text-xs text-[#667085]">{p.description}</p>
                  </div>
                  <p className="text-xs font-semibold text-[#0B2D6B]">{p.duration_days} days validity</p>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 11: Preview Completed Listing */}
        {step === 11 && (
          <div className="space-y-4">
            <h2 className="text-xl font-extrabold text-[#0B2D6B] font-heading">11. Preview Your Listing</h2>
            <div className="border border-[#E4E7EC] rounded-lg p-5 bg-[#F5F7FA] space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <span className="px-2 py-0.5 rounded bg-[#0B2D6B] text-white text-xs font-semibold">
                    {selectedCategory?.name}
                  </span>
                  <h3 className="text-2xl font-extrabold text-[#0B2D6B] mt-1 font-heading">
                    {year} {selectedBrand?.name} {modelName} {variant}
                  </h3>
                  <p className="text-xs text-[#667085]">{selectedDistrict?.name}, Tamil Nadu</p>
                </div>
                <p className="text-2xl font-extrabold text-[#172033] tabular-nums">
                  {formatINR(Number(priceInr || 0))}
                </p>
              </div>
              {images.length > 0 && (
                <div className="flex gap-2 overflow-x-auto">
                  {images.map((img, i) => (
                    <img key={i} src={img} alt="" className="w-28 h-20 object-cover rounded border" />
                  ))}
                </div>
              )}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs bg-white p-4 rounded border border-[#E4E7EC]">
                <div><span className="text-[#667085]">Fuel:</span> <strong>{fuelType}</strong></div>
                <div><span className="text-[#667085]">Transmission:</span> <strong>{transmission}</strong></div>
                <div><span className="text-[#667085]">KM / Hours:</span> <strong>{kmDriven || "N/A"}</strong></div>
                <div><span className="text-[#667085]">Package:</span> <strong>{selectedPackage?.name}</strong></div>
              </div>
              <p className="text-sm text-[#172033]">{description}</p>
            </div>
          </div>
        )}

        {/* Step 12: Complete Payment & Submit */}
        {step === 12 && (
          <div className="space-y-5 max-w-xl">
            <h2 className="text-xl font-extrabold text-[#0B2D6B] font-heading flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-[#FF6B00]" />
              12. {freeLaunch ? "Review & Final Submission" : "Payment & Final Submission"}
            </h2>

            <div className="bg-[#F5F7FA] border border-[#E4E7EC] rounded-lg p-5 space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Package: <strong>{selectedPackage?.name || "Standard"}</strong></span>
                <span className="tabular-nums">{freeLaunch ? "₹0 (Free Launch)" : formatINR(selectedPackage?.price_inr || 0)}</span>
              </div>
              {!freeLaunch && (
                <div className="flex justify-between text-xs text-[#667085]">
                  <span>GST (18%)</span>
                  <span className="tabular-nums">{formatINR(gstAmount)}</span>
                </div>
              )}
              <div className="pt-2 border-t border-[#E4E7EC] flex justify-between text-base font-extrabold text-[#0B2D6B]">
                <span>Total Payable</span>
                <span className="tabular-nums">{totalPayable === 0 ? (freeLaunch ? "₹0 (Free Launch)" : "₹0 (Free Plan)") : formatINR(totalPayable)}</span>
              </div>
            </div>

            {!freeLaunch && totalPayable > 0 && (
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-[#0B2D6B]">Select Payment Method</label>
                <div className="grid grid-cols-3 gap-2">
                  {(["UPI", "Card", "NetBanking"] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setPaymentMethod(m)}
                      className={`py-2.5 px-3 rounded-md border text-xs font-semibold cursor-pointer ${
                        paymentMethod === m
                          ? "bg-[#0B2D6B] text-white border-[#0B2D6B]"
                          : "bg-white text-[#172033] border-[#E4E7EC]"
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <button
              type="button"
              disabled={busy}
              onClick={submitFinalListing}
              className="w-full py-3 px-6 rounded-md bg-[#FF6B00] hover:bg-[#E55D00] text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
            >
              {busy
                ? "Processing & Submitting..."
                : !freeLaunch && totalPayable > 0
                  ? `Pay ${formatINR(totalPayable)} & Submit for Approval`
                  : "Submit Listing for Admin Approval"}
            </button>
          </div>
        )}

        {/* Step 13: Confirmation Screen */}
        {step === 13 && createdVehicle && (
          <div className="py-6 text-center space-y-4">
            <CheckCircle2 className="w-14 h-14 text-emerald-600 mx-auto" />
            <h2 className="text-2xl font-extrabold text-[#0B2D6B] font-heading">
              13. Listing Submitted for Admin Approval!
            </h2>
            <p className="text-sm text-[#667085] max-w-lg mx-auto">
              Your listing reference code is <strong className="text-[#0B2D6B]">{createdVehicle.referenceCode}</strong>.
              {createdVehicle.invoiceNumber && (
                <> Payment invoice <strong>{createdVehicle.invoiceNumber}</strong> has been generated.</>
              )}{" "}
              Once approved by our moderation team, it will appear live on MotorMap.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Link
                href={user?.role === "business" ? "/dashboard/business/" : "/dashboard/"}
                className="px-5 py-2.5 rounded-md bg-[#0B2D6B] text-white text-sm font-semibold"
              >
                Go to Dashboard
              </Link>
              <Link
                href="/vehicles/"
                className="px-5 py-2.5 rounded-md border border-[#E4E7EC] text-[#0B2D6B] text-sm font-semibold"
              >
                Browse Marketplace
              </Link>
            </div>
          </div>
        )}

        {/* Navigation Footer (Steps 1-12) */}
        {step < 13 && (
          <div className="pt-4 border-t border-[#E4E7EC] flex items-center justify-between">
            <button
              type="button"
              disabled={step === 1}
              onClick={() => {
                setError("");
                setStep((s) => Math.max(1, s - 1));
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md border border-[#E4E7EC] text-sm font-semibold text-[#0B2D6B] disabled:opacity-40 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              Previous Step
            </button>

            {step < 12 && (
              <button
                type="button"
                onClick={goNext}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-md bg-[#0B2D6B] hover:bg-[#071E4A] text-white text-sm font-semibold cursor-pointer"
              >
                Continue
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
