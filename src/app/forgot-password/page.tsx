"use client";

import React, { useState } from "react";
import Link from "next/link";
import { MotorMapLogo } from "@/components/brand/MotorMapLogo";
import { KeyRound, CheckCircle2 } from "lucide-react";

export default function ForgotPasswordPage() {
  const [step, setStep] = useState<"request" | "reset" | "done">("request");
  const [identifier, setIdentifier] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [message, setMessage] = useState("");
  const [devOtp, setDevOtp] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function requestReset(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ step: "request", identifier }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not send reset code.");
        return;
      }
      setMessage(data.message);
      if (data.devPreviewOtp) setDevOtp(data.devPreviewOtp);
      setStep("reset");
    } finally {
      setLoading(false);
    }
  }

  async function submitReset(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ step: "reset", identifier, code, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Password reset failed.");
        return;
      }
      setStep("done");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F5F7FA] flex flex-col justify-center py-12 px-4">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center space-y-3">
        <Link href="/" className="inline-block">
          <MotorMapLogo variant="main" className="h-12 w-auto mx-auto" />
        </Link>
        <h1 className="text-2xl font-extrabold text-[#0B2D6B] font-heading">Reset Your Password</h1>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md bg-white border border-[#E4E7EC] rounded-lg p-6 sm:p-8 space-y-4">
        {error && <div className="p-3 rounded bg-red-50 border border-red-200 text-xs text-red-700">{error}</div>}

        {step === "request" && (
          <form onSubmit={requestReset} className="space-y-4">
            <p className="text-xs text-[#667085]">
              Enter your registered email address or mobile number to receive a 6-digit reset verification code.
            </p>
            <input
              type="text"
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="Email or mobile number"
              className="w-full px-3 py-2.5 text-sm border border-[#E4E7EC] rounded-md"
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 rounded-md bg-[#0B2D6B] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <KeyRound className="w-4 h-4" />
              {loading ? "Sending..." : "Send Verification Code"}
            </button>
          </form>
        )}

        {step === "reset" && (
          <form onSubmit={submitReset} className="space-y-4">
            <div className="p-3 rounded bg-blue-50 border border-blue-200 text-xs text-[#0B2D6B] space-y-1">
              <p>{message}</p>
              {devOtp && <p className="font-mono font-bold">Dev OTP Preview: {devOtp}</p>}
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">6-Digit Verification Code</label>
              <input
                type="text"
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Enter 6-digit code"
                className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">New Password (min 8 chars)</label>
              <input
                type="password"
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 rounded-md bg-[#FF6B00] text-white text-sm font-semibold cursor-pointer"
            >
              {loading ? "Updating..." : "Update Password"}
            </button>
          </form>
        )}

        {step === "done" && (
          <div className="text-center space-y-3 py-4">
            <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
            <p className="text-sm font-bold text-[#0B2D6B]">Your password has been reset.</p>
            <Link href="/login/" className="inline-block px-5 py-2 rounded-md bg-[#0B2D6B] text-white text-sm font-semibold">
              Proceed to Login
            </Link>
          </div>
        )}

        <div className="pt-2 text-center">
          <Link href="/login/" className="text-xs font-semibold text-[#00A3FF] hover:underline">
            Back to Login
          </Link>
        </div>
      </div>
    </div>
  );
}
