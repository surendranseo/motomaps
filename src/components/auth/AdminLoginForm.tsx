"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShieldCheck, Lock, ArrowLeft, LogOut, Eye, EyeOff } from "lucide-react";
import { MotorMapLogo } from "@/components/brand/MotorMapLogo";

export function AdminLoginForm({
  nonAdminUser,
}: {
  nonAdminUser?: { name: string; role: string } | null;
}) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: email, password, portal: "admin" }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Administrator authentication failed.");
        return;
      }
      router.push("/admin/");
      router.refresh();
    } catch {
      setError("Network error while verifying administrator credentials.");
    } finally {
      setLoading(false);
    }
  }

  async function handleSignOut() {
    setLoading(true);
    await fetch("/api/auth/logout/", { method: "POST" });
    router.refresh();
    setLoading(false);
  }

  return (
    <div className="min-h-screen bg-[#071B42] flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center space-y-3">
        <Link href="/" className="inline-block">
          <MotorMapLogo variant="dark" className="h-11 sm:h-12 w-auto mx-auto" />
        </Link>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-orange-300 text-xs font-semibold">
          <ShieldCheck className="w-3.5 h-3.5 text-[#FF6B00]" />
          Super Admin Portal
        </div>
        <h1 className="text-2xl font-extrabold text-white font-heading">
          MotorMap Administration
        </h1>
        <p className="text-xs sm:text-sm text-slate-300">
          Restricted access for authorized MotorMap platform administrators only.
        </p>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white border border-[#E4E7EC] rounded-lg shadow-xl p-6 sm:p-8 space-y-5">
          {nonAdminUser && (
            <div className="p-3.5 rounded-md bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-2">
              <p>
                Signed in as <strong>{nonAdminUser.name}</strong> ({nonAdminUser.role}). Sign out before logging in with Super Admin credentials.
              </p>
              <button
                type="button"
                onClick={handleSignOut}
                disabled={loading}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-amber-700 text-white font-semibold cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out Current Account
              </button>
            </div>
          )}

          {error && (
            <div className="p-3 rounded bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">
                Super Admin Email
              </label>
              <input
                type="email"
                required
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@motormap.in"
                className="w-full px-3 py-2.5 text-sm border border-[#E4E7EC] rounded-md focus:outline-none focus:border-[#0B2D6B]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter administrator password"
                  className="w-full px-3 py-2.5 pr-10 text-sm border border-[#E4E7EC] rounded-md focus:outline-none focus:border-[#0B2D6B]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#667085] hover:text-[#0B2D6B] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-md bg-[#0B2D6B] hover:bg-[#071E4A] text-white text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60"
            >
              <Lock className="w-4 h-4 text-[#FF6B00]" />
              {loading ? "Authenticating..." : "Sign In to Admin Panel"}
            </button>
          </form>

          <div className="pt-3 border-t border-[#E4E7EC] flex items-center justify-between text-xs text-[#667085]">
            <Link href="/" className="inline-flex items-center gap-1 hover:text-[#0B2D6B] font-medium">
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to MotorMap
            </Link>
            <Link href="/login/" className="hover:text-[#0B2D6B]">
              User Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
