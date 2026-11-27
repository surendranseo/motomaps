"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { X } from "lucide-react";

const SESSION_KEY = "mm_visitor_prompt_dismissed";

export function VisitorLoginPrompt({
  isLoggedIn,
  promptSeconds = 15,
}: {
  isLoggedIn: boolean;
  promptSeconds?: number;
}) {
  const [visible, setVisible] = useState(false);
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const lastActivityRef = useRef<number>(Date.now());
  const activeSecondsRef = useRef<number>(0);

  const isAuthOrDashboard =
    pathname?.startsWith("/login") ||
    pathname?.startsWith("/register") ||
    pathname?.startsWith("/forgot-password") ||
    pathname?.startsWith("/admin") ||
    pathname?.startsWith("/dashboard");

  useEffect(() => {
    if (isLoggedIn || isAuthOrDashboard) return;
    try {
      if (sessionStorage.getItem(SESSION_KEY) === "1") return;
    } catch {
      return;
    }

    const markActive = () => {
      lastActivityRef.current = Date.now();
    };

    window.addEventListener("scroll", markActive, { passive: true });
    window.addEventListener("mousemove", markActive, { passive: true });
    window.addEventListener("keydown", markActive, { passive: true });
    window.addEventListener("touchstart", markActive, { passive: true });
    window.addEventListener("click", markActive, { passive: true });

    const interval = window.setInterval(() => {
      // Do not count idle time if user is inactive (>10s since last interaction)
      if (Date.now() - lastActivityRef.current <= 10_000) {
        activeSecondsRef.current += 1;
      }
      if (activeSecondsRef.current >= promptSeconds) {
        try {
          if (sessionStorage.getItem(SESSION_KEY) !== "1") {
            setVisible(true);
            sessionStorage.setItem(SESSION_KEY, "1");
          }
        } catch {
          setVisible(true);
        }
        window.clearInterval(interval);
      }
    }, 1000);

    return () => {
      window.clearInterval(interval);
      window.removeEventListener("scroll", markActive);
      window.removeEventListener("mousemove", markActive);
      window.removeEventListener("keydown", markActive);
      window.removeEventListener("touchstart", markActive);
      window.removeEventListener("click", markActive);
    };
  }, [isLoggedIn, isAuthOrDashboard, promptSeconds]);

  function dismiss() {
    try {
      sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      // ignore
    }
    setVisible(false);
  }

  if (!visible || isLoggedIn || isAuthOrDashboard) return null;

  const qs = searchParams?.toString();
  const currentUrl = `${pathname || "/"}${qs ? `?${qs}` : ""}`;
  const encodedNext = encodeURIComponent(currentUrl);

  return (
    <div
      role="dialog"
      aria-label="Create a free MotorMap account"
      className="fixed inset-x-0 bottom-0 sm:inset-x-auto sm:right-5 sm:bottom-5 z-50 sm:max-w-md"
    >
      <div className="bg-white border-t sm:border border-[#E4E7EC] rounded-t-xl sm:rounded-lg shadow-2xl p-4 sm:p-5 space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm sm:text-base font-extrabold text-[#0B2D6B] font-heading">
              Find your next vehicle with MotorMap
            </p>
            <p className="text-xs sm:text-sm text-[#667085] mt-1 leading-relaxed">
              Create a free account to save vehicles, contact sellers and manage your listings.
            </p>
          </div>
          <button
            type="button"
            onClick={dismiss}
            aria-label="Dismiss prompt"
            className="p-1 rounded-md text-[#667085] hover:text-[#0B2D6B] hover:bg-[#F5F7FA] shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <Link
            href={`/register/?next=${encodedNext}`}
            onClick={dismiss}
            className="flex-1 sm:flex-initial text-center px-4 py-2 rounded-md bg-[#FF6B00] hover:bg-[#E55D00] text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap"
          >
            Register Free
          </Link>
          <Link
            href={`/login/?next=${encodedNext}`}
            onClick={dismiss}
            className="flex-1 sm:flex-initial text-center px-4 py-2 rounded-md bg-[#0B2D6B] hover:bg-[#071E4A] text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap"
          >
            Login
          </Link>
          <button
            type="button"
            onClick={dismiss}
            className="w-full sm:w-auto px-3 py-2 rounded-md border border-[#E4E7EC] text-xs font-semibold text-[#667085] hover:text-[#0B2D6B] cursor-pointer"
          >
            Continue Browsing
          </button>
        </div>
      </div>
    </div>
  );
}
