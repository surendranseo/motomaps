"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  CreditCard,
  ShieldCheck,
  Trash2,
  Upload,
} from "lucide-react";
import { formatINR } from "@/lib/format";

interface RegisterBusinessFormProps {
  categories: { id: number; name: string; slug: string }[];
  districts: { id: number; name: string; tamilName?: string; slug: string }[];
  localities: { id: number; districtId: number; name: string }[];
  packages?: {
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
  user?: { id: number; name: string; email: string | null; mobile: string | null; role: string } | null;
  freeLaunch?: boolean;
}

const STEPS = [
  "Business Info",
  "Services & Hours",
  "Location & Contact",
  "Media & Account",
  "Plan & Submit",
];

const SUGGESTED_SERVICES = [
  "Periodic Servicing",
  "Engine & Clutch Repair",
  "AC Service & Gas Refill",
  "Wheel Alignment & Balancing",
  "Ceramic Coating & PPF",
  "24x7 Towing & Recovery",
  "Genuine OEM Spares",
  "Motor Insurance Renewal",
  "Self-Drive Rentals",
  "DC Fast Charging",
];

export function RegisterBusinessForm({
  categories,
  districts,
  localities,
  packages = [],
  user: initialUser = null,
  freeLaunch = true,
}: RegisterBusinessFormProps) {
  const [step, setStep] = useState(1);
  const [user, setUser] = useState(initialUser);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const [name, setName] = useState("");
  const [categoryId, setCategoryId] = useState(String(categories[0]?.id || ""));
  const [description, setDescription] = useState("");
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [customServices, setCustomServices] = useState("");
  const [workingHours, setWorkingHours] = useState("Mon-Sat: 9:00 AM - 8:00 PM");

  const [districtId, setDistrictId] = useState(
    String(districts.find((d) => d.slug === "coimbatore")?.id || districts[0]?.id || "")
  );
  const [localityId, setLocalityId] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState(initialUser?.mobile || "");
  const [whatsapp, setWhatsapp] = useState(initialUser?.mobile || "");
  const [email, setEmail] = useState(initialUser?.email || "");
  const [website, setWebsite] = useState("");

  const [logoUrl, setLogoUrl] = useState("");
  const [coverUrl, setCoverUrl] = useState("");
  const [gallery, setGallery] = useState<string[]>([]);

  // Inline quick auth
  const [authMode, setAuthMode] = useState<"login" | "register">("register");
  const [authName, setAuthName] = useState("");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [awaitingOtp, setAwaitingOtp] = useState(false);
  const [otpEmail, setOtpEmail] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [otpHint, setOtpHint] = useState("");

  const bizPackages = useMemo(
    () => packages.filter((p) => p.target_role === "business"),
    [packages]
  );
  const [packageId, setPackageId] = useState<number>(bizPackages[0]?.id || 0);
  const [paymentMethod, setPaymentMethod] = useState<"UPI" | "Card" | "NetBanking">("UPI");

  const [submitted, setSubmitted] = useState<{
    id: number;
    referenceCode: string;
    slug: string;
    invoiceNumber?: string;
  } | null>(null);

  const filteredLocalities = useMemo(
    () => localities.filter((l) => String(l.districtId) === districtId),
    [districtId, localities]
  );

  const selectedPkg = bizPackages.find((p) => p.id === packageId) || bizPackages[0];
  const effectivePkgPrice = freeLaunch ? 0 : selectedPkg?.price_inr || 0;
  const gstAmount = effectivePkgPrice > 0 ? Math.round(effectivePkgPrice * 0.18) : 0;
  const totalPayable = effectivePkgPrice + gstAmount;

  function toggleServiceTag(srv: string) {
    setSelectedServices((prev) =>
      prev.includes(srv) ? prev.filter((s) => s !== srv) : [...prev, srv]
    );
  }

  function combinedServices(): string[] {
    const custom = customServices
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    return Array.from(new Set([...selectedServices, ...custom]));
  }

  async function uploadAsset(file: File, target: "logo" | "cover" | "gallery") {
    if (!user) {
      setError("Sign in or create a business account below before uploading photos.");
      return;
    }
    setError("");
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", "businesses");
      const res = await fetch("/api/upload/", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Upload failed.");
        return;
      }
      if (target === "logo") setLogoUrl(data.filePath);
      else if (target === "cover") setCoverUrl(data.filePath);
      else setGallery((prev) => [...prev, data.filePath].slice(0, 10));
    } finally {
      setBusy(false);
    }
  }

  async function handleQuickAuth(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const endpoint = authMode === "login" ? "/api/auth/login/" : "/api/auth/register/";
      const payload =
        authMode === "login"
          ? { identifier: authEmail || phone, password: authPassword }
          : {
              name: authName || name || "Business Owner",
              mobile: phone || undefined,
              email: authEmail || email,
              password: authPassword,
              confirmPassword: authPassword,
              role: "business",
              businessName: name || authName,
              termsAccepted: true,
            };
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.requiresEmailVerification) {
          setOtpEmail(data.email || authEmail || email);
          setAwaitingOtp(true);
        }
        setError(data.error || "Authentication failed.");
        return;
      }
      if (data.requiresEmailVerification) {
        setOtpEmail(data.email || authEmail || email);
        setOtpHint(data.message || "Enter the 6-digit verification code sent to your email.");
        setAwaitingOtp(true);
        return;
      }
      setUser(data.user);
      if (!email && data.user?.email) setEmail(data.user.email);
      if (!phone && data.user?.mobile) setPhone(data.user.mobile);
    } finally {
      setBusy(false);
    }
  }

  async function handleInlineOtpVerify(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const res = await fetch("/api/auth/verify-email/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: otpEmail, code: otpCode }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid verification code.");
        return;
      }
      setAwaitingOtp(false);
      setUser(data.user);
      if (!email && data.user?.email) setEmail(data.user.email);
    } finally {
      setBusy(false);
    }
  }

  function validateStep(current: number): string {
    if (current === 1) {
      if (!name.trim()) return "Enter your business or service name.";
      if (!categoryId) return "Select a service category.";
      if (description.trim().length < 15) return "Add at least 15 characters describing your services.";
    }
    if (current === 3) {
      if (!districtId) return "Select your Tamil Nadu district.";
      if (phone.replace(/[^0-9]/g, "").length < 10) return "Enter a valid 10-digit contact phone number.";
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
    setStep((s) => Math.min(5, s + 1));
  }

  async function handleSubmit() {
    setError("");
    if (!freeLaunch && selectedPkg && selectedPkg.price_inr > 0 && !user) {
      setError("Please sign in on Step 4 to complete Featured Partner payment.");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/businesses/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          categoryId: Number(categoryId),
          districtId: Number(districtId),
          localityId: localityId ? Number(localityId) : null,
          phone,
          whatsapp: whatsapp || phone,
          email,
          website,
          address,
          workingHours,
          services: combinedServices(),
          description,
          logoUrl: logoUrl || null,
          coverUrl: coverUrl || null,
          gallery,
          packageId: selectedPkg?.id || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not submit business registration.");
        return;
      }

      let invoiceNumber: string | undefined;
      if (!freeLaunch && selectedPkg && selectedPkg.price_inr > 0 && user) {
        const payRes = await fetch("/api/payments/checkout/", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            targetType: "business_featured",
            targetId: data.id,
            packageId: selectedPkg.id,
            paymentMethod,
          }),
        });
        const payData = await payRes.json();
        if (payRes.ok) invoiceNumber = payData.invoiceNumber;
      }

      setSubmitted({
        id: data.id,
        referenceCode: data.referenceCode || `MM-BIZ-${data.id}`,
        slug: data.slug,
        invoiceNumber,
      });
    } catch {
      setError("Network error while submitting.");
    } finally {
      setBusy(false);
    }
  }

  if (submitted) {
    return (
      <div className="bg-white border border-emerald-200 rounded-lg p-6 sm:p-10 text-center space-y-4">
        <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
        <h2 className="text-2xl font-extrabold text-[#0B2D6B] font-heading">
          Service / Business Submitted for Approval!
        </h2>
        <p className="text-sm text-[#667085] max-w-lg mx-auto">
          Reference Code: <strong className="text-[#0B2D6B] font-mono">{submitted.referenceCode}</strong>.
          {submitted.invoiceNumber && (
            <> Invoice <strong>{submitted.invoiceNumber}</strong> confirmed.</>
          )}{" "}
          Once approved by our moderation team, your profile will go live in the MotorMap Tamil Nadu directory.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link href="/businesses/" className="px-4 py-2.5 rounded-md bg-[#0B2D6B] text-white text-sm font-semibold">
            Browse Directory
          </Link>
          {user ? (
            <Link href="/dashboard/business/" className="px-4 py-2.5 rounded-md bg-[#FF6B00] text-white text-sm font-semibold">
              Go to Business Dashboard
            </Link>
          ) : (
            <Link href="/register/" className="px-4 py-2.5 rounded-md border border-[#E4E7EC] text-sm font-semibold text-[#0B2D6B]">
              Create Business Owner Account
            </Link>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Progress Bar */}
      <div className="bg-white border border-[#E4E7EC] rounded-lg p-4 space-y-3">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-[#0B2D6B]">
            Step {step} of 5: {STEPS[step - 1]}
          </span>
          <span className="font-semibold text-[#667085] tabular-nums">{Math.round((step / 5) * 100)}%</span>
        </div>
        <div className="w-full h-2 bg-[#F5F7FA] rounded-full overflow-hidden">
          <div className="h-full bg-[#FF6B00] transition-all duration-300" style={{ width: `${(step / 5) * 100}%` }} />
        </div>
        <div className="hidden sm:grid grid-cols-5 gap-1.5">
          {STEPS.map((label, idx) => {
            const num = idx + 1;
            return (
              <button
                key={label}
                type="button"
                disabled={num > step}
                onClick={() => num < step && setStep(num)}
                className={`py-1.5 px-2 rounded text-[11px] font-semibold truncate text-center ${
                  num === step
                    ? "bg-[#0B2D6B] text-white"
                    : num < step
                      ? "bg-emerald-50 text-emerald-700 cursor-pointer"
                      : "text-[#667085]"
                }`}
              >
                {num}. {label}
              </button>
            );
          })}
        </div>
      </div>

      {error && <div className="p-3 rounded-md bg-red-50 border border-red-200 text-xs sm:text-sm text-red-700">{error}</div>}

      <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 sm:p-8 space-y-5">
        {step === 1 && (
          <div className="space-y-4">
            <h2 className="text-lg sm:text-xl font-extrabold text-[#0B2D6B] font-heading">
              1. Business &amp; Service Details
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">Business Name *</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Kongu Car Care Centre"
                  className="w-full px-3 py-2.5 text-sm border border-[#E4E7EC] rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">Service Category *</label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full px-3 py-2.5 text-sm border border-[#E4E7EC] rounded-md bg-white"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">Business Description *</label>
              <textarea
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe your services, supported vehicles, diagnostic tools, and local service coverage..."
                className="w-full px-3 py-2.5 text-sm border border-[#E4E7EC] rounded-md"
              />
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <h2 className="text-lg sm:text-xl font-extrabold text-[#0B2D6B] font-heading">
              2. Services Offered &amp; Working Hours
            </h2>
            <div>
              <p className="text-xs font-semibold text-[#0B2D6B] mb-2">Tap services you provide:</p>
              <div className="flex flex-wrap gap-2">
                {SUGGESTED_SERVICES.map((srv) => {
                  const active = selectedServices.includes(srv);
                  return (
                    <button
                      key={srv}
                      type="button"
                      onClick={() => toggleServiceTag(srv)}
                      className={`px-3 py-1.5 rounded-md text-xs font-semibold border cursor-pointer ${
                        active
                          ? "bg-[#0B2D6B] text-white border-[#0B2D6B]"
                          : "bg-[#F5F7FA] text-[#172033] border-[#E4E7EC]"
                      }`}
                    >
                      {srv}
                    </button>
                  );
                })}
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">
                Additional Services (comma-separated)
              </label>
              <input
                type="text"
                value={customServices}
                onChange={(e) => setCustomServices(e.target.value)}
                placeholder="e.g. Battery Replacement, Nitrogen Inflation, Doorstep Inspection"
                className="w-full px-3 py-2.5 text-sm border border-[#E4E7EC] rounded-md"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">Working Hours</label>
              <input
                type="text"
                value={workingHours}
                onChange={(e) => setWorkingHours(e.target.value)}
                className="w-full px-3 py-2.5 text-sm border border-[#E4E7EC] rounded-md"
              />
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <h2 className="text-lg sm:text-xl font-extrabold text-[#0B2D6B] font-heading">
              3. District Location &amp; Contact Information
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">Tamil Nadu District *</label>
                <select
                  value={districtId}
                  onChange={(e) => {
                    setDistrictId(e.target.value);
                    setLocalityId("");
                  }}
                  className="w-full px-3 py-2.5 text-sm border border-[#E4E7EC] rounded-md bg-white"
                >
                  {districts.map((d) => (
                    <option key={d.id} value={d.id}>{d.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">City / Town / Locality</label>
                <select
                  value={localityId}
                  onChange={(e) => setLocalityId(e.target.value)}
                  className="w-full px-3 py-2.5 text-sm border border-[#E4E7EC] rounded-md bg-white"
                >
                  <option value="">Select locality (optional)</option>
                  {filteredLocalities.map((l) => (
                    <option key={l.id} value={l.id}>{l.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">Full Street Address</label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Door No, Street, Area, PIN"
                className="w-full px-3 py-2.5 text-sm border border-[#E4E7EC] rounded-md"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">Phone Number *</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="10-digit mobile"
                  className="w-full px-3 py-2.5 text-sm border border-[#E4E7EC] rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">WhatsApp Number</label>
                <input
                  type="tel"
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  placeholder="Same as phone if blank"
                  className="w-full px-3 py-2.5 text-sm border border-[#E4E7EC] rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="contact@yourbusiness.in"
                  className="w-full px-3 py-2.5 text-sm border border-[#E4E7EC] rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">Website (optional)</label>
                <input
                  type="url"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-3 py-2.5 text-sm border border-[#E4E7EC] rounded-md"
                />
              </div>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-5">
            <h2 className="text-lg sm:text-xl font-extrabold text-[#0B2D6B] font-heading">
              4. Workshop Media &amp; Account Link
            </h2>

            {!user ? (
              <div className="p-4 sm:p-5 rounded-lg bg-[#F5F7FA] border border-[#E4E7EC] space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs sm:text-sm font-bold text-[#0B2D6B]">
                    Sign in or create a Business Account to upload photos &amp; manage enquiries
                  </p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setAuthMode("register")}
                      className={`px-3 py-1 rounded text-xs font-semibold cursor-pointer ${authMode === "register" ? "bg-[#0B2D6B] text-white" : "bg-white border"}`}
                    >
                      Quick Register
                    </button>
                    <button
                      type="button"
                      onClick={() => setAuthMode("login")}
                      className={`px-3 py-1 rounded text-xs font-semibold cursor-pointer ${authMode === "login" ? "bg-[#0B2D6B] text-white" : "bg-white border"}`}
                    >
                      Login
                    </button>
                  </div>
                </div>
                {awaitingOtp ? (
                  <form onSubmit={handleInlineOtpVerify} className="space-y-2.5 bg-white p-3 rounded border border-[#E4E7EC]">
                    <p className="text-xs font-semibold text-[#0B2D6B]">
                      {otpHint || `Enter verification code sent to ${otpEmail}`}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <input
                        type="text"
                        required
                        maxLength={6}
                        value={otpCode}
                        onChange={(e) => setOtpCode(e.target.value.replace(/[^0-9]/g, ""))}
                        placeholder="6-digit OTP"
                        className="px-3 py-2 text-sm border border-[#E4E7EC] rounded-md w-40 font-mono tracking-widest"
                      />
                      <button
                        type="submit"
                        disabled={busy}
                        className="px-4 py-2 rounded-md bg-[#FF6B00] text-white text-xs font-semibold cursor-pointer"
                      >
                        Verify Email &amp; Continue
                      </button>
                    </div>
                  </form>
                ) : (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      {authMode === "register" && (
                        <input
                          type="text"
                          value={authName}
                          onChange={(e) => setAuthName(e.target.value)}
                          placeholder="Owner Full Name"
                          className="px-3 py-2 text-sm bg-white border border-[#E4E7EC] rounded-md"
                        />
                      )}
                      <input
                        type="email"
                        value={authEmail}
                        onChange={(e) => setAuthEmail(e.target.value)}
                        placeholder="Email address"
                        className="px-3 py-2 text-sm bg-white border border-[#E4E7EC] rounded-md"
                      />
                      <input
                        type="password"
                        value={authPassword}
                        onChange={(e) => setAuthPassword(e.target.value)}
                        placeholder="Password (min 8 chars)"
                        className="px-3 py-2 text-sm bg-white border border-[#E4E7EC] rounded-md"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleQuickAuth}
                      disabled={busy}
                      className="px-4 py-2 rounded-md bg-[#0B2D6B] text-white text-xs font-semibold cursor-pointer"
                    >
                      {authMode === "register" ? "Create Business Account" : "Sign In"}
                    </button>
                  </>
                )}
                <p className="text-[11px] text-[#667085]">
                  Or skip this step and submit without photos; an admin can link your account later.
                </p>
              </div>
            ) : (
              <div className="p-3 rounded bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                Signed in as <strong>{user.name}</strong>. Uploads will attach directly to your business profile.
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="border border-[#E4E7EC] rounded-lg p-4 space-y-2">
                <p className="text-xs font-bold text-[#0B2D6B]">Business Logo</p>
                {logoUrl && <img src={logoUrl} alt="Logo" className="w-16 h-16 object-contain border rounded p-1" />}
                <label className="inline-flex items-center gap-2 px-3 py-2 rounded bg-[#F5F7FA] border text-xs font-semibold cursor-pointer">
                  <Upload className="w-3.5 h-3.5 text-[#FF6B00]" />
                  Upload Logo
                  <input type="file" accept="image/*" onChange={(e) => e.target.files?.[0] && uploadAsset(e.target.files[0], "logo")} className="hidden" />
                </label>
              </div>
              <div className="border border-[#E4E7EC] rounded-lg p-4 space-y-2">
                <p className="text-xs font-bold text-[#0B2D6B]">Cover Photo</p>
                {coverUrl && <img src={coverUrl} alt="Cover" className="w-full h-24 object-cover border rounded" />}
                <label className="inline-flex items-center gap-2 px-3 py-2 rounded bg-[#F5F7FA] border text-xs font-semibold cursor-pointer">
                  <Upload className="w-3.5 h-3.5 text-[#FF6B00]" />
                  Upload Cover
                  <input type="file" accept="image/*" onChange={(e) => e.target.files?.[0] && uploadAsset(e.target.files[0], "cover")} className="hidden" />
                </label>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-bold text-[#0B2D6B]">Workshop / Service Gallery</p>
              <label className="inline-flex items-center gap-2 px-3 py-2 rounded bg-[#F5F7FA] border text-xs font-semibold cursor-pointer">
                <Upload className="w-3.5 h-3.5 text-[#FF6B00]" />
                Add Workshop Photos
                <input type="file" accept="image/*" onChange={(e) => e.target.files?.[0] && uploadAsset(e.target.files[0], "gallery")} className="hidden" />
              </label>
              {gallery.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                  {gallery.map((g, idx) => (
                    <div key={idx} className="relative border rounded overflow-hidden">
                      <img src={g} alt="" className="aspect-[4/3] w-full object-cover" />
                      <button
                        type="button"
                        onClick={() => setGallery((prev) => prev.filter((_, i) => i !== idx))}
                        className="absolute top-1 right-1 p-1 rounded bg-white text-red-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {step === 5 && (
          <div className="space-y-5">
            <h2 className="text-lg sm:text-xl font-extrabold text-[#0B2D6B] font-heading flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-[#FF6B00]" />
              5. {freeLaunch ? "Review Plan & Submit" : "Choose Directory Plan & Submit"}
            </h2>

            {freeLaunch && (
              <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 font-medium">
                Free Tamil Nadu Launch Active — All dealerships and automotive service businesses can list for ₹0 with no subscription or upfront payment.
              </div>
            )}

            {bizPackages.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {bizPackages.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPackageId(p.id)}
                    className={`p-4 rounded-lg border text-left space-y-2 cursor-pointer ${
                      packageId === p.id
                        ? "border-[#FF6B00] bg-orange-50/40 ring-1 ring-[#FF6B00]"
                        : "border-[#E4E7EC] bg-white"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-[#0B2D6B]">{p.name}</span>
                      {freeLaunch && p.price_inr > 0 ? (
                        <span className="px-2 py-0.5 rounded bg-emerald-600 text-white text-[10px] font-bold">Free Launch</span>
                      ) : p.isPopular ? (
                        <span className="px-2 py-0.5 rounded bg-[#FF6B00] text-white text-[10px] font-bold">Popular</span>
                      ) : null}
                    </div>
                    <p className="text-xl font-extrabold tabular-nums">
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
                  </button>
                ))}
              </div>
            )}

            {!freeLaunch && totalPayable > 0 && (
              <div className="p-4 rounded-lg bg-[#F5F7FA] border border-[#E4E7EC] space-y-3">
                <div className="flex justify-between text-xs">
                  <span>Plan Price</span>
                  <span>{formatINR(selectedPkg?.price_inr || 0)}</span>
                </div>
                <div className="flex justify-between text-xs text-[#667085]">
                  <span>GST (18%)</span>
                  <span>{formatINR(gstAmount)}</span>
                </div>
                <div className="flex justify-between text-sm font-extrabold text-[#0B2D6B] pt-2 border-t">
                  <span>Total Payable</span>
                  <span>{formatINR(totalPayable)}</span>
                </div>
                <div className="grid grid-cols-3 gap-2 pt-1">
                  {(["UPI", "Card", "NetBanking"] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setPaymentMethod(m)}
                      className={`py-2 rounded border text-xs font-semibold cursor-pointer ${
                        paymentMethod === m ? "bg-[#0B2D6B] text-white border-[#0B2D6B]" : "bg-white"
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
              onClick={handleSubmit}
              className="w-full py-3 px-6 rounded-md bg-[#FF6B00] hover:bg-[#E55D00] text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
            >
              {busy
                ? "Submitting..."
                : !freeLaunch && totalPayable > 0
                  ? `Pay ${formatINR(totalPayable)} & Submit Business`
                  : "Submit Business Free for Admin Approval"}
            </button>
          </div>
        )}

        <div className="pt-4 border-t border-[#E4E7EC] flex items-center justify-between gap-3">
          <button
            type="button"
            disabled={step === 1}
            onClick={() => {
              setError("");
              setStep((s) => Math.max(1, s - 1));
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-[#E4E7EC] text-xs sm:text-sm font-semibold text-[#0B2D6B] disabled:opacity-40 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Previous
          </button>

          {step < 5 && (
            <button
              type="button"
              onClick={goNext}
              className="inline-flex items-center gap-1.5 px-4 sm:px-5 py-2 rounded-md bg-[#0B2D6B] hover:bg-[#071E4A] text-white text-xs sm:text-sm font-semibold cursor-pointer"
            >
              Continue
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
