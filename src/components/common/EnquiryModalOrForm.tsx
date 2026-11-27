"use client";

import React, { useState } from "react";
import { Send, CheckCircle2 } from "lucide-react";

export function EnquiryForm({
  targetType,
  targetId,
  targetLabel,
  defaultName = "",
  defaultPhone = "",
  defaultEmail = "",
}: {
  targetType: "vehicle" | "dealer" | "business";
  targetId: number;
  targetLabel: string;
  defaultName?: string;
  defaultPhone?: string;
  defaultEmail?: string;
}) {
  const [senderName, setSenderName] = useState(defaultName);
  const [senderPhone, setSenderPhone] = useState(defaultPhone);
  const [senderEmail, setSenderEmail] = useState(defaultEmail);
  const [message, setMessage] = useState(
    `Hello, I am interested in ${targetLabel}. Please share availability and best time to connect.`
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetType,
          targetId,
          senderName,
          senderPhone,
          senderEmail,
          message,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not submit enquiry.");
        return;
      }
      setSent(true);
    } catch {
      setError("Network error while sending enquiry.");
    } finally {
      setLoading(false);
    }
  }

  if (sent) {
    return (
      <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 space-y-2">
        <div className="flex items-center gap-2 font-semibold text-sm">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          Enquiry Sent Successfully
        </div>
        <p className="text-xs text-emerald-800">
          Your enquiry for {targetLabel} has been delivered to the seller&apos;s dashboard.
        </p>
        <button
          type="button"
          onClick={() => setSent(false)}
          className="text-xs font-semibold text-[#0B2D6B] underline"
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      {error && (
        <div className="p-2.5 rounded bg-red-50 border border-red-200 text-xs text-red-700">{error}</div>
      )}
      <div>
        <label className="block text-xs font-medium text-[#667085] mb-1">Your Name *</label>
        <input
          type="text"
          required
          value={senderName}
          onChange={(e) => setSenderName(e.target.value)}
          placeholder="Enter full name"
          className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md bg-white focus:outline-none focus:border-[#00A3FF]"
        />
      </div>
      <div>
        <label className="block text-xs font-medium text-[#667085] mb-1">Mobile Number *</label>
        <input
          type="tel"
          required
          value={senderPhone}
          onChange={(e) => setSenderPhone(e.target.value)}
          placeholder="10-digit mobile number"
          className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md bg-white focus:outline-none focus:border-[#00A3FF]"
        />
      </div>
      <div>
        <label className="block text-xs font-medium text-[#667085] mb-1">Email (optional)</label>
        <input
          type="email"
          value={senderEmail}
          onChange={(e) => setSenderEmail(e.target.value)}
          placeholder="you@example.com"
          className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md bg-white focus:outline-none focus:border-[#00A3FF]"
        />
      </div>
      <div>
        <label className="block text-xs font-medium text-[#667085] mb-1">Message *</label>
        <textarea
          required
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md bg-white focus:outline-none focus:border-[#00A3FF]"
        />
      </div>
      <button
        type="submit"
        disabled={loading}
        className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-md bg-[#FF6B00] hover:bg-[#E55D00] text-white text-sm font-semibold transition-colors disabled:opacity-60 cursor-pointer"
      >
        <Send className="w-4 h-4" />
        {loading ? "Sending..." : "Send Enquiry"}
      </button>
    </form>
  );
}
