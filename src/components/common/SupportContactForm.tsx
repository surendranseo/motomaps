"use client";

import React, { useState } from "react";
import { CheckCircle2, Send } from "lucide-react";

export function SupportContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [category, setCategory] = useState("General Enquiry");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [ticketId, setTicketId] = useState<number | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/support", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, category, subject, message }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not submit message.");
        return;
      }
      setTicketId(data.id);
    } catch {
      setError("Network error while submitting support request.");
    } finally {
      setLoading(false);
    }
  }

  if (ticketId) {
    return (
      <div className="bg-white border border-emerald-200 rounded-lg p-8 text-center space-y-3">
        <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
        <h2 className="text-xl font-bold text-[#0B2D6B]">Support Ticket #{ticketId} Received</h2>
        <p className="text-sm text-[#667085]">
          Our Tamil Nadu marketplace support team has logged your request and will reply via email or phone.
        </p>
        <button
          type="button"
          onClick={() => {
            setTicketId(null);
            setSubject("");
            setMessage("");
          }}
          className="text-sm font-semibold text-[#00A3FF] underline cursor-pointer"
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-4">
      {error && <div className="p-3 rounded bg-red-50 border border-red-200 text-xs text-red-700">{error}</div>}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">Full Name *</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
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
            className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">Mobile Number</label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Optional 10-digit mobile"
            className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">Topic</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md bg-white"
          >
            <option>General Enquiry</option>
            <option>Vehicle Listing Help</option>
            <option>Dealer Onboarding</option>
            <option>Business Directory</option>
            <option>Billing &amp; Invoices</option>
            <option>Safety &amp; Moderation</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">Subject *</label>
        <input
          type="text"
          required
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md"
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">Message *</label>
        <textarea
          required
          rows={5}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md"
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#FF6B00] hover:bg-[#E55D00] text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
      >
        <Send className="w-4 h-4" />
        {loading ? "Sending..." : "Submit Support Request"}
      </button>
    </form>
  );
}
