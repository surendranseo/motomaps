"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

const CHANNEL_NAME = "motormap_realtime";
const STORAGE_KEY = "motormap_realtime_ts";

export function notifyRealtimeUpdate() {
  if (typeof window === "undefined") return;
  const ts = String(Date.now());
  try {
    localStorage.setItem(STORAGE_KEY, ts);
  } catch {
    // Ignore storage quota / privacy mode errors
  }
  try {
    const ch = new BroadcastChannel(CHANNEL_NAME);
    ch.postMessage({ ts });
    ch.close();
  } catch {
    // BroadcastChannel unavailable
  }
}

export function RealtimeSync() {
  const router = useRouter();
  const lastVersionRef = useRef<string | null>(null);
  const lastRefreshAtRef = useRef<number>(0);

  useEffect(() => {
    let active = true;

    const triggerRefresh = () => {
      const now = Date.now();
      if (now - lastRefreshAtRef.current < 800) return;
      lastRefreshAtRef.current = now;
      router.refresh();
    };

    const checkServerVersion = async (refreshIfChanged: boolean) => {
      try {
        const res = await fetch("/api/sync/", { cache: "no-store" });
        if (!res.ok || !active) return;
        const data = await res.json();
        const v = String(data?.v || "0");
        if (lastVersionRef.current === null) {
          lastVersionRef.current = v;
          return;
        }
        if (v !== lastVersionRef.current) {
          lastVersionRef.current = v;
          if (refreshIfChanged) triggerRefresh();
        }
      } catch {
        // Ignore transient network errors
      }
    };

    checkServerVersion(false);

    let channel: BroadcastChannel | null = null;
    try {
      channel = new BroadcastChannel(CHANNEL_NAME);
      channel.onmessage = () => {
        triggerRefresh();
        checkServerVersion(false);
      };
    } catch {
      // BroadcastChannel unsupported
    }

    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) {
        triggerRefresh();
        checkServerVersion(false);
      }
    };

    const onFocusOrVisible = () => {
      if (document.visibilityState === "visible") {
        checkServerVersion(true);
      }
    };

    window.addEventListener("storage", onStorage);
    window.addEventListener("focus", onFocusOrVisible);
    document.addEventListener("visibilitychange", onFocusOrVisible);

    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        checkServerVersion(true);
      }
    }, 5000);

    return () => {
      active = false;
      window.clearInterval(interval);
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("focus", onFocusOrVisible);
      document.removeEventListener("visibilitychange", onFocusOrVisible);
      try {
        channel?.close();
      } catch {
        // Ignore
      }
    };
  }, [router]);

  return null;
}
