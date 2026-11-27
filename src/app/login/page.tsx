"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { LogIn, ArrowRight, MailCheck } from "lucide-react";
import { MotorMapLogo } from "@/components/brand/MotorMapLogo";

function LoginFormInner() {
  const router = useRouter();
  const sp = useSearchParams();
  const nextParam = sp.get("next") || "";
  const urlError = sp.get("error") || "";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(
    urlError === "google_not_configured"
      ? "Google Sign-In is not configured on this server yet. Please use Email login or Register."
      : urlError
        ? "Google Sign-In could not be completed. Please try Email login."
        : ""
  );
  const [loading, setLoading] = useState(false);

  // Email verification step if unverified
  const [verifyEmailAddr, setVerifyEmailAddr] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [otpHint, setOtpHint] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: email, password }),
      });
      const data = await res.json();
      if (res.status === 403 && data.requiresEmailVerification) {
        setVerifyEmailAddr(data.email || email);
        if (data.testOtpPreview) setOtpHint(data.testOtpPreview);
        setError(data.error || "Please verify your email first.");
        return;
      }
      if (!res.ok) {
        setError(data.error || "Login failed.");
        return;
      }
      const target =
        nextParam && nextParam.startsWith("/") && data.user?.role !== "admin"
          ? nextParam
          : data.redirectTo || "/dashboard/";
      router.push(target);
      router.refresh();
    } catch {
      setError("Network error while logging in.");
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyOtp(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/verify-email/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "verify", email: verifyEmailAddr, code: otpCode }),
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
      body: JSON.stringify({ action: "resend", email: verifyEmailAddr }),
    });
    const data = await res.json();
    if (res.ok && data.testOtpPreview) setOtpHint(data.testOtpPreview);
  }

  const googleHref = `/api/auth/google/${nextParam ? `?next=${encodeURIComponent(nextParam)}` : ""}`;
  const registerHref = `/register/${nextParam ? `?next=${encodeURIComponent(nextParam)}` : ""}`;

  return (
    <div className="min-h-screen bg-[#F5F7FA] flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center space-y-3">
        <Link href="/" className="inline-block">
          <MotorMapLogo variant="main" className="h-11 sm:h-12 w-auto mx-auto" />
        </Link>
        <h1 className="text-2xl font-extrabold text-[#0B2D6B] font-heading">
          {verifyEmailAddr ? "Verify your email" : "Sign in to MotorMap"}
        </h1>
        <p className="text-sm text-[#667085]">
          {verifyEmailAddr
            ? `Enter the 6-digit verification code for ${verifyEmailAddr}.`
            : "Access your saved vehicles, listings, enquiries, or business profile."}
        </p>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white border border-[#E4E7EC] rounded-lg shadow-sm p-6 sm:p-8 space-y-5">
          {error && (
            <div className="p-3 rounded bg-red-50 border border-red-200 text-xs text-red-700 font-medium">{error}</div>
          )}

          {verifyEmailAddr ? (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              {otpHint && (
                <div className="p-3 rounded bg-blue-50 border border-blue-200 text-xs text-[#0B2D6B]">
                  Verification Code (Local Test Mode): <strong className="font-mono text-sm">{otpHint}</strong>
                </div>
              )}
              <div>
                <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">6-Digit Email Code</label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  placeholder="Enter 6-digit code"
                  className="w-full px-3 py-2.5 text-sm border border-[#E4E7EC] rounded-md tracking-widest font-mono"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-md bg-[#FF6B00] hover:bg-[#E55D00] text-white text-sm font-semibold cursor-pointer"
              >
                <MailCheck className="w-4 h-4" />
                {loading ? "Verifying..." : "Verify Email & Continue"}
              </button>
              <div className="flex justify-between text-xs pt-1">
                <button type="button" onClick={resendOtp} className="text-[#00A3FF] font-semibold hover:underline cursor-pointer">
                  Resend verification code
                </button>
                <button type="button" onClick={() => setVerifyEmailAddr("")} className="text-[#667085] hover:underline cursor-pointer">
                  Use another email
                </button>
              </div>
            </form>
          ) : (
            <>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">Email Address</label>
                  <input
                    type="text"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@gmail.com"
                    className="w-full px-3 py-2.5 text-sm border border-[#E4E7EC] rounded-md focus:outline-none focus:border-[#00A3FF]"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-semibold text-[#0B2D6B]">Password</label>
                    <Link href="/forgot-password/" className="text-xs font-medium text-[#00A3FF] hover:underline">
                      Forgot password?
                    </Link>
                  </div>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full px-3 py-2.5 text-sm border border-[#E4E7EC] rounded-md focus:outline-none focus:border-[#00A3FF]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-md bg-[#FF6B00] hover:bg-[#E55D00] text-white text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60"
                >
                  <LogIn className="w-4 h-4" />
                  {loading ? "Signing in..." : "Login"}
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
                New to MotorMap?{" "}
                <Link
                  href={registerHref}
                  className="font-semibold text-[#0B2D6B] hover:text-[#FF6B00] inline-flex items-center gap-0.5"
                >
                  Register free <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F5F7FA]" />}>
      <LoginFormInner />
    </Suspense>
  );
}
