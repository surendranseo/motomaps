"use client";

import React, { useState } from "react";
import { Heart } from "lucide-react";
import { useRouter } from "next/navigation";

export function SaveListingButton({
  vehicleId,
  initialSaved = false,
  className = "",
}: {
  vehicleId: number;
  initialSaved?: boolean;
  className?: string;
}) {
  const [saved, setSaved] = useState(initialSaved);
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  async function toggleSave(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (busy) return;
    setBusy(true);
    try {
      const res = await fetch("/api/saved-vehicles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ vehicleId }),
      });
      if (res.status === 401) {
        router.push("/login/");
        return;
      }
      if (res.ok) {
        const data = await res.json();
        setSaved(Boolean(data.saved));
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      onClick={toggleSave}
      aria-label={saved ? "Remove from saved vehicles" : "Save vehicle"}
      title={saved ? "Saved" : "Save listing"}
      className={`inline-flex items-center justify-center rounded-md border transition-colors ${
        saved
          ? "bg-orange-50 border-[#FF6B00] text-[#FF6B00]"
          : "bg-white/95 border-[#E4E7EC] text-[#667085] hover:text-[#FF6B00] hover:border-[#FF6B00]"
      } ${className || "w-8 h-8"}`}
    >
      <Heart className={`w-4 h-4 ${saved ? "fill-[#FF6B00]" : ""}`} />
    </button>
  );
}
