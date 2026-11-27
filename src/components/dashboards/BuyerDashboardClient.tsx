"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Trash2, ExternalLink, HeartOff } from "lucide-react";
import { DashboardShell, type NavItem } from "./DashboardShell";
import { AccountSettingsPanel } from "./AccountSettingsPanel";
import { formatINR, formatDate } from "@/lib/format";

export function BuyerDashboardClient({
  user,
  districts,
  savedVehicles: initialSaved,
  savedSearches: initialSearches,
  enquiries,
  recentlyViewed,
  notifications,
}: {
  user: any;
  districts: { id: number; name: string }[];
  savedVehicles: any[];
  savedSearches: any[];
  enquiries: any[];
  recentlyViewed: any[];
  notifications: any[];
}) {
  const [tab, setTab] = useState("overview");
  const [savedList, setSavedList] = useState(initialSaved);
  const [searches, setSearches] = useState(initialSearches);
  const router = useRouter();

  const navItems: NavItem[] = [
    { id: "overview", label: "Overview" },
    { id: "saved", label: "Saved Vehicles", badge: savedList.length },
    { id: "searches", label: "Saved Searches", badge: searches.length },
    { id: "enquiries", label: "Enquiries", badge: enquiries.length },
    { id: "recent", label: "Recently Viewed" },
    { id: "notifications", label: "Notifications", badge: notifications.length },
    { id: "profile", label: "Profile" },
    { id: "settings", label: "Settings" },
  ];

  async function removeFavourite(vehicleId: number) {
    const res = await fetch("/api/saved-vehicles", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ vehicleId }),
    });
    if (res.ok) {
      setSavedList((prev) => prev.filter((v) => v.id !== vehicleId));
      router.refresh();
    }
  }

  async function deleteSearch(id: number) {
    const res = await fetch(`/api/saved-searches?id=${id}`, { method: "DELETE" });
    if (res.ok) setSearches((prev) => prev.filter((s) => s.id !== id));
  }

  return (
    <DashboardShell
      title="Buyer Dashboard"
      roleLabel="Buyer Account"
      userName={user.name}
      navItems={navItems}
      activeTab={tab}
      onTabChange={setTab}
      notificationsCount={notifications.filter((n) => !n.is_read).length}
    >
      {tab === "overview" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-[#E4E7EC] rounded-lg p-5">
              <p className="text-xs text-[#667085]">Saved Vehicles</p>
              <p className="text-2xl font-extrabold text-[#0B2D6B] mt-1 tabular-nums">{savedList.length}</p>
            </div>
            <div className="bg-white border border-[#E4E7EC] rounded-lg p-5">
              <p className="text-xs text-[#667085]">Saved Searches</p>
              <p className="text-2xl font-extrabold text-[#0B2D6B] mt-1 tabular-nums">{searches.length}</p>
            </div>
            <div className="bg-white border border-[#E4E7EC] rounded-lg p-5">
              <p className="text-xs text-[#667085]">Enquiries Sent</p>
              <p className="text-2xl font-extrabold text-[#FF6B00] mt-1 tabular-nums">{enquiries.length}</p>
            </div>
            <div className="bg-white border border-[#E4E7EC] rounded-lg p-5">
              <p className="text-xs text-[#667085]">Recently Viewed</p>
              <p className="text-2xl font-extrabold text-[#00A3FF] mt-1 tabular-nums">{recentlyViewed.length}</p>
            </div>
          </div>

          <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#0B2D6B] font-heading">Recent Enquiries</h2>
              <Link href="/vehicles/" className="text-xs font-semibold text-[#00A3FF]">Browse Vehicles →</Link>
            </div>
            {enquiries.length === 0 ? (
              <p className="text-sm text-[#667085]">You haven&apos;t sent any vehicle or dealer enquiries yet.</p>
            ) : (
              <div className="space-y-2.5">
                {enquiries.slice(0, 5).map((e) => (
                  <div key={e.id} className="p-3.5 rounded-md bg-[#F5F7FA] border border-[#E4E7EC] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                    <div>
                      <p className="font-bold text-[#0B2D6B]">{e.vehicle_title || `${e.target_type} #${e.target_id}`}</p>
                      <p className="text-[#667085] mt-0.5">{e.message}</p>
                      {e.owner_reply && <p className="text-emerald-700 font-semibold mt-1">Seller Reply: {e.owner_reply}</p>}
                    </div>
                    <span className="px-2 py-0.5 rounded bg-white border border-[#E4E7EC] font-semibold capitalize shrink-0">
                      {e.lead_status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === "saved" && (
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-[#0B2D6B] font-heading">Saved Vehicles ({savedList.length})</h2>
          {savedList.length === 0 ? (
            <div className="bg-white border border-[#E4E7EC] rounded-lg p-10 text-center space-y-3">
              <p className="text-sm text-[#667085]">No saved vehicles yet.</p>
              <Link href="/vehicles/" className="inline-block px-4 py-2 rounded-md bg-[#0B2D6B] text-white text-xs font-semibold">
                Explore Marketplace
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {savedList.map((v) => (
                <div key={v.id} className="bg-white border border-[#E4E7EC] rounded-lg overflow-hidden">
                  <img src={v.primary_image || "/vehicles/maruti-swift.webp"} alt={v.title} className="w-full aspect-[4/3] object-cover" />
                  <div className="p-4 space-y-2">
                    <Link href={`/vehicle/${v.slug}/`} className="font-bold text-sm text-[#0B2D6B] hover:text-[#00A3FF] block">
                      {v.title}
                    </Link>
                    <p className="text-base font-extrabold text-[#172033]">{formatINR(v.price_inr)}</p>
                    <p className="text-xs text-[#667085]">{v.district_name}</p>
                    <div className="pt-2 flex items-center justify-between border-t border-[#E4E7EC]">
                      <Link href={`/vehicle/${v.slug}/`} className="text-xs font-semibold text-[#00A3FF]">View Listing</Link>
                      <button
                        type="button"
                        onClick={() => removeFavourite(v.id)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 cursor-pointer"
                      >
                        <HeartOff className="w-3.5 h-3.5" /> Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === "searches" && (
        <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-4">
          <h2 className="text-lg font-bold text-[#0B2D6B] font-heading">Saved Searches</h2>
          {searches.length === 0 ? (
            <p className="text-sm text-[#667085]">Save any search filter combination on the Vehicle Marketplace page to access it here.</p>
          ) : (
            <div className="space-y-2.5">
              {searches.map((s) => (
                <div key={s.id} className="p-3.5 rounded-md bg-[#F5F7FA] border border-[#E4E7EC] flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-[#0B2D6B]">{s.name}</p>
                    <p className="text-xs text-[#667085] font-mono">{s.query_string}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/vehicles/?${s.query_string}`}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-[#0B2D6B] text-white text-xs font-semibold"
                    >
                      Run <ExternalLink className="w-3 h-3" />
                    </Link>
                    <button type="button" onClick={() => deleteSearch(s.id)} className="p-1.5 text-red-600 cursor-pointer">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === "enquiries" && (
        <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-4">
          <h2 className="text-lg font-bold text-[#0B2D6B] font-heading">My Enquiries ({enquiries.length})</h2>
          {enquiries.map((e) => (
            <div key={e.id} className="p-4 rounded-md border border-[#E4E7EC] space-y-1 text-sm">
              <div className="flex justify-between">
                <span className="font-bold text-[#0B2D6B]">{e.vehicle_title || `${e.target_type} #${e.target_id}`}</span>
                <span className="text-xs text-[#667085]">{formatDate(e.created_at)}</span>
              </div>
              <p className="text-xs text-[#667085]">{e.message}</p>
              {e.owner_reply && (
                <p className="text-xs text-emerald-700 font-semibold pt-1">Reply: {e.owner_reply}</p>
              )}
            </div>
          ))}
        </div>
      )}

      {tab === "recent" && (
        <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-4">
          <h2 className="text-lg font-bold text-[#0B2D6B] font-heading">Recently Viewed Vehicles</h2>
          {recentlyViewed.length === 0 ? (
            <p className="text-sm text-[#667085]">Vehicles you open while signed in appear here automatically.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {recentlyViewed.map((v) => (
                <Link key={v.id} href={`/vehicle/${v.slug}/`} className="border border-[#E4E7EC] rounded-lg p-3 flex items-center gap-3 hover:border-[#0B2D6B]">
                  <img src={v.primary_image || "/vehicles/maruti-swift.webp"} alt={v.title} className="w-20 h-16 object-cover rounded" />
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#0B2D6B] truncate">{v.title}</p>
                    <p className="text-xs font-extrabold text-[#172033]">{formatINR(v.price_inr)}</p>
                    <p className="text-[11px] text-[#667085]">{v.district_name}</p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === "notifications" && (
        <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-3">
          <h2 className="text-lg font-bold text-[#0B2D6B] font-heading">Notifications</h2>
          {notifications.length === 0 ? (
            <p className="text-sm text-[#667085]">No notifications yet.</p>
          ) : (
            notifications.map((n) => (
              <div key={n.id} className="p-3.5 rounded bg-[#F5F7FA] border border-[#E4E7EC]">
                <p className="text-sm font-bold text-[#0B2D6B]">{n.title}</p>
                <p className="text-xs text-[#667085] mt-0.5">{n.body}</p>
              </div>
            ))
          )}
        </div>
      )}

      {(tab === "profile" || tab === "settings") && (
        <AccountSettingsPanel user={user} districts={districts} />
      )}
    </DashboardShell>
  );
}
