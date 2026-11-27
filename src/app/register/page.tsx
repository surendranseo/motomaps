"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { UserPlus, MailCheck } from "lucide-react";
import { MotorMapLogo } from "@/components/brand/MotorMapLogo";
import { TAMIL_NADU_DISTRICTS } from "@/data/tamilnadu-districts";
import { BUSINESS_CATEGORIES } from "@/data/seed-catalog";

function RegisterFormInner() {
  const router = useRouter();
  const sp = useSearchParams();
  const nextParam = sp.get("next") || "";
  const initialType = sp.get("type") === "business" ? "business" : "customer";

  const [role, setRole] = useState<"customer" | "business">(initialType);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [businessCategorySlug, setBusinessCategorySlug] = useState("vehicle-dealerships");
  const [districtSlug, setDistrictSlug] = useState("chennai");
  const [termsAccepted, setTermsAccepted] = useState(false);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Email verification OTP step
  const [verifyStep, setVerifyStep] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [otpPreview, setOtpPreview] = useState("");
  const [verifyMsg, setVerifyMsg] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          mobile,
          password,
          confirmPassword,
          role,
          businessName,
          businessCategorySlug,
          districtSlug,
          termsAccepted,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Registration failed.");
        return;
      }
      setVerifyStep(true);
      setVerifyMsg(data.message || "Enter the 6-digit code to verify your email.");
      if (data.testOtpPreview) setOtpPreview(data.testOtpPreview);
    } catch {
      setError("Network error during registration.");
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyEmail(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/verify-email/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "verify", email, code: otpCode }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Verification failed.");
        return;
      }
      const target = nextParam && nextParam.startsWith("/") ? nextParam : data.redirectTo || "/dashboard/";
      router.push(target);
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  async function resendOtp() {
    setError("");
    const res = await fetch("/api/auth/verify-email/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "resend", email }),
    });
    const data = await res.json();
    if (res.ok) {
      setVerifyMsg(data.message || "New verification code sent.");
      if (data.testOtpPreview) setOtpPreview(data.testOtpPreview);
    }
  }

  const googleHref = `/api/auth/google/${nextParam ? `?next=${encodeURIComponent(nextParam)}` : ""}`;
  const loginHref = `/login/${nextParam ? `?next=${encodeURIComponent(nextParam)}` : ""}`;

  return (
    <div className="min-h-screen bg-[#F5F7FA] flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-lg text-center space-y-2.5">
        <Link href="/" className="inline-block">
          <MotorMapLogo variant="main" className="h-11 sm:h-12 w-auto mx-auto" />
        </Link>
        <h1 className="text-2xl font-extrabold text-[#0B2D6B] font-heading">
          {verifyStep ? "Verify Your Email Address" : "Create your free MotorMap account"}
        </h1>
        <p className="text-sm text-[#667085]">
          {verifyStep
            ? `We sent a 6-digit verification code to ${email}.`
            : "Buy, sell vehicles, or list your dealership or service business free during launch."}
        </p>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-lg">
        <div className="bg-white border border-[#E4E7EC] rounded-lg shadow-sm p-6 sm:p-8 space-y-5">
          {error && (
            <div className="p-3 rounded bg-red-50 border border-red-200 text-xs text-red-700 font-medium">{error}</div>
          )}

          {verifyStep ? (
            <form onSubmit={handleVerifyEmail} className="space-y-4">
              <div className="p-3.5 rounded bg-blue-50 border border-blue-200 text-xs text-[#0B2D6B] space-y-1">
                <p>{verifyMsg}</p>
                {otpPreview && (
                  <p>
                    Verification Code (Local Test Mode):{" "}
                    <strong className="font-mono text-sm text-[#FF6B00]">{otpPreview}</strong>
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">6-Digit Verification Code *</label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  placeholder="Enter 6-digit code"
                  className="w-full px-3 py-2.5 text-sm border border-[#E4E7EC] rounded-md font-mono tracking-widest"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-md bg-[#FF6B00] hover:bg-[#E55D00] text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
              >
                <MailCheck className="w-4 h-4" />
                {loading ? "Activating Account..." : "Verify Email & Activate Account"}
              </button>

              <div className="flex items-center justify-between text-xs pt-1">
                <button type="button" onClick={resendOtp} className="font-semibold text-[#00A3FF] hover:underline cursor-pointer">
                  Resend code
                </button>
                <button type="button" onClick={() => setVerifyStep(false)} className="text-[#667085] hover:underline cursor-pointer">
                  Edit registration details
                </button>
              </div>
            </form>
          ) : (
            <>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#0B2D6B] mb-1.5">Account Type</label>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setRole("customer")}
                      className={`p-3 rounded-md border text-left transition-colors cursor-pointer ${
                        role === "customer"
                          ? "bg-[#0B2D6B] text-white border-[#0B2D6B]"
                          : "bg-[#F5F7FA] text-[#172033] border-[#E4E7EC] hover:border-[#0B2D6B]"
                      }`}
                    >
                      <p className="text-xs sm:text-sm font-bold">Customer</p>
                      <p className={`text-[11px] mt-0.5 ${role === "customer" ? "text-slate-200" : "text-[#667085]"}`}>
                        Buy, save &amp; sell vehicles
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => setRole("business")}
                      className={`p-3 rounded-md border text-left transition-colors cursor-pointer ${
                        role === "business"
                          ? "bg-[#0B2D6B] text-white border-[#0B2D6B]"
                          : "bg-[#F5F7FA] text-[#172033] border-[#E4E7EC] hover:border-[#0B2D6B]"
                      }`}
                    >
                      <p className="text-xs sm:text-sm font-bold">Business</p>
                      <p className={`text-[11px] mt-0.5 ${role === "business" ? "text-slate-200" : "text-[#667085]"}`}>
                        Dealers, garages &amp; services
                      </p>
                    </button>
                  </div>
                </div>

                {role === "business" && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-md bg-[#F5F7FA] border border-[#E4E7EC]">
                    <div>
                      <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">Business / Showroom Name *</label>
                      <input
                        type="text"
                        required
                        value={businessName}
                        onChange={(e) => setBusinessName(e.target.value)}
                        placeholder="e.g. Kovai Auto Hub"
                        className="w-full px-3 py-2 text-sm bg-white border border-[#E4E7EC] rounded-md"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">Business Category *</label>
                      <select
                        value={businessCategorySlug}
                        onChange={(e) => setBusinessCategorySlug(e.target.value)}
                        className="w-full px-3 py-2 text-sm bg-white border border-[#E4E7EC] rounded-md"
                      >
                        <option value="vehicle-dealerships">Vehicle Dealership / Showroom</option>
                        {BUSINESS_CATEGORIES.map((bc) => (
                          <option key={bc.slug} value={bc.slug}>{bc.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">Full Name *</label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your full name"
                      className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">Email Address *</label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@gmail.com"
                      className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">
                      Mobile Number <span className="text-[#667085] font-normal">(optional)</span>
                    </label>
                    <input
                      type="tel"
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value)}
                      placeholder="10-digit mobile"
                      className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">District</label>
                    <select
                      value={districtSlug}
                      onChange={(e) => setDistrictSlug(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md bg-white"
                    >
                      {TAMIL_NADU_DISTRICTS.map((d) => (
                        <option key={d.slug} value={d.slug}>
                          {d.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">Password (min 8 chars) *</label>
                    <input
                      type="password"
                      required
                      minLength={8}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Create password"
                      className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">Confirm Password *</label>
                    <input
                      type="password"
                      required
                      minLength={8}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Repeat password"
                      className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md"
                    />
                  </div>
                </div>

                <label className="flex items-start gap-2 text-xs text-[#667085]">
                  <input
                    type="checkbox"
                    checked={termsAccepted}
                    onChange={(e) => setTermsAccepted(e.target.checked)}
                    className="mt-0.5 rounded"
                  />
                  <span>
                    I agree to the{" "}
                    <Link href="/terms/" className="text-[#00A3FF] underline">Terms &amp; Conditions</Link> and{" "}
                    <Link href="/privacy-policy/" className="text-[#00A3FF] underline">Privacy Policy</Link>.
                  </span>
                </label>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-md bg-[#FF6B00] hover:bg-[#E55D00] text-white text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60"
                >
                  <UserPlus className="w-4 h-4" />
                  {loading ? "Creating Account..." : "Register Free"}
                </button>
              </form>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-[#E4E7EC]" />
                </div>
                <div className="relative flex justify-center text-xs">
                  <span className="bg-white px-3 text-[#667085]">or</span>
                </div>
              </div>

              <a
                href={googleHref}
                className="w-full inline-flex items-center justify-center gap-2.5 py-2.5 px-4 rounded-md border border-[#E4E7EC] bg-white hover:bg-[#F5F7FA] text-sm font-semibold text-[#172033] transition-colors"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                  <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z" />
                  <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z" />
                  <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z" />
                  <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z" />
                </svg>
                Continue with Google
              </a>

              <div className="pt-2 border-t border-[#E4E7EC] text-center text-sm text-[#667085]">
                Already have an account?{" "}
                <Link href={loginHref} className="font-semibold text-[#0B2D6B] hover:text-[#FF6B00]">
                  Login here
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F5F7FA]" />}>
      <RegisterFormInner />
    </Suspense>
  );
}
