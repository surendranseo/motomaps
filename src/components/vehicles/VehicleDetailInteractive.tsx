"use client";

import React, { useEffect, useState } from "react";
import { Phone, MessageCircle, Flag, ChevronLeft, ChevronRight, CheckCircle2 } from "lucide-react";

export function VehicleGallery({
  images,
  title,
}: {
  images: { id: number; filePath: string; altText: string }[];
  title: string;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const safeImages = images.length > 0 ? images : [{ id: 0, filePath: "/vehicles/maruti-swift.webp", altText: title }];
  const current = safeImages[activeIndex] || safeImages[0];

  return (
    <div className="space-y-3">
      <div className="relative aspect-[4/3] bg-[#F5F7FA] rounded-lg overflow-hidden border border-[#E4E7EC]">
        <img src={current.filePath} alt={current.altText || title} className="w-full h-full object-cover" />
        {safeImages.length > 1 && (
          <>
            <button
              type="button"
              aria-label="Previous Image"
              onClick={() => setActiveIndex((i) => (i - 1 + safeImages.length) % safeImages.length)}
              className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 border border-[#E4E7EC] flex items-center justify-center text-[#0B2D6B] hover:bg-white cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              aria-label="Next Image"
              onClick={() => setActiveIndex((i) => (i + 1) % safeImages.length)}
              className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 border border-[#E4E7EC] flex items-center justify-center text-[#0B2D6B] hover:bg-white cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </>
        )}
      </div>

      {safeImages.length > 1 && (
        <div className="flex gap-2.5 overflow-x-auto pb-1">
          {safeImages.map((img, idx) => (
            <button
              key={img.id || idx}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`w-20 h-16 rounded-md overflow-hidden border-2 shrink-0 cursor-pointer ${
                idx === activeIndex ? "border-[#FF6B00]" : "border-[#E4E7EC] opacity-75 hover:opacity-100"
              }`}
            >
              <img src={img.filePath} alt="" className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function VehicleContactActions({
  vehicleId,
  phone,
  whatsapp,
  title,
}: {
  vehicleId: number;
  phone: string;
  whatsapp: string;
  title: string;
}) {
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    fetch("/api/events/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ eventType: "vehicle_view", targetType: "vehicle", targetId: vehicleId }),
    }).catch(() => {});
  }, [vehicleId]);

  function handleRevealPhone() {
    setRevealed(true);
    fetch("/api/events/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ eventType: "vehicle_phone_click", targetType: "vehicle", targetId: vehicleId }),
    }).catch(() => {});
  }

  function handleWhatsappClick() {
    fetch("/api/events/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ eventType: "vehicle_whatsapp_click", targetType: "vehicle", targetId: vehicleId }),
    }).catch(() => {});
  }

  const waHref = `https://wa.me/91${(whatsapp || phone).replace(/[^0-9]/g, "").slice(-10)}?text=${encodeURIComponent(
    `Hello, I saw your listing "${title}" on MotorMap (motormap.in) and would like to connect.`
  )}`;

  return (
    <div className="space-y-2.5">
      {!revealed ? (
        <button
          type="button"
          onClick={handleRevealPhone}
          className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-md bg-[#0B2D6B] hover:bg-[#071E4A] text-white text-sm font-semibold transition-colors cursor-pointer"
        >
          <Phone className="w-4 h-4" />
          Show Seller Phone Number
        </button>
      ) : (
        <a
          href={`tel:+91${phone.slice(-10)}`}
          className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-md bg-[#0B2D6B] text-white text-sm font-bold"
        >
          <Phone className="w-4 h-4" />
          +91 {phone.slice(-10)}
        </a>
      )}

      <a
        href={waHref}
        target="_blank"
        rel="noopener noreferrer"
        onClick={handleWhatsappClick}
        className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors"
      >
        <MessageCircle className="w-4 h-4" />
        Chat on WhatsApp
      </a>
    </div>
  );
}

export function ReportListingButton({ vehicleId }: { vehicleId: number }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("Incorrect price or specifications");
  const [details, setDetails] = useState("");
  const [done, setDone] = useState(false);

  async function submitReport(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/reports", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ vehicleId, reason, details }),
    });
    if (res.ok) setDone(true);
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#667085] hover:text-red-600 cursor-pointer"
      >
        <Flag className="w-3.5 h-3.5" />
        Report this listing
      </button>

      {open && (
        <div className="mt-3 p-4 rounded-lg border border-[#E4E7EC] bg-[#F5F7FA]">
          {done ? (
            <p className="text-xs text-emerald-700 font-medium flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" />
              Thank you. Our moderation team will review this listing.
            </p>
          ) : (
            <form onSubmit={submitReport} className="space-y-2.5">
              <select
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#E4E7EC] rounded"
              >
                <option value="Incorrect price or specifications">Incorrect price or specifications</option>
                <option value="Vehicle already sold">Vehicle already sold</option>
                <option value="Duplicate or spam listing">Duplicate or spam listing</option>
                <option value="Suspected fraud or misleading contact">Suspected fraud or misleading contact</option>
              </select>
              <textarea
                rows={2}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="Additional details..."
                className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#E4E7EC] rounded"
              />
              <button
                type="submit"
                className="px-3 py-1.5 rounded bg-red-600 text-white text-xs font-semibold cursor-pointer"
              >
                Submit Report
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
