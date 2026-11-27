"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Edit2,
  PauseCircle,
  PlayCircle,
  RotateCcw,
  CheckSquare,
  Trash2,
  HeartOff,
  ExternalLink,
} from "lucide-react";
import { DashboardShell, type NavItem } from "./DashboardShell";
import { AccountSettingsPanel } from "./AccountSettingsPanel";
import { SellVehicleWizard } from "@/components/sell/SellVehicleWizard";
import { notifyRealtimeUpdate } from "@/components/common/RealtimeSync";
import { formatINR, formatDate, statusBadgeLabel } from "@/lib/format";

export function CustomerDashboardClient({
  user,
  myListings: initialListings,
  savedVehicles: initialSaved,
  savedSearches: initialSearches,
  recentlyViewed,
  sentEnquiries,
  receivedEnquiries: initialReceived,
  notifications,
  packages,
  freeLaunch = true,
  catalog,
}: {
  user: any;
  myListings: any[];
  savedVehicles: any[];
  savedSearches: any[];
  recentlyViewed: any[];
  sentEnquiries: any[];
  receivedEnquiries: any[];
  notifications: any[];
  packages: any[];
  freeLaunch?: boolean;
  catalog: {
    categories: any[];
    brands: any[];
    models: any[];
    districts: any[];
    localities: any[];
  };
}) {
  const [tab, setTab] = useState("overview");
  const [listings, setListings] = useState(initialListings);
  const [savedList, setSavedList] = useState(initialSaved);
  const [searches, setSearches] = useState(initialSearches);
  const [received, setReceived] = useState(initialReceived);

  useEffect(() => setListings(initialListings), [initialListings]);
  useEffect(() => setSavedList(initialSaved), [initialSaved]);
  useEffect(() => setSearches(initialSearches), [initialSearches]);
  useEffect(() => setReceived(initialReceived), [initialReceived]);

  const [editing, setEditing] = useState<any | null>(null);
  const [editPrice, setEditPrice] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [replyDrafts, setReplyDrafts] = useState<Record<number, string>>({});
  const [msg, setMsg] = useState("");
  const router = useRouter();

  const navItems: NavItem[] = [
    { id: "overview", label: "Overview" },
    { id: "profile", label: "My Profile" },
    { id: "listings", label: "My Vehicle Listings", badge: listings.length },
    { id: "add", label: "Add Vehicle" },
    { id: "saved", label: "Saved Vehicles", badge: savedList.length },
    { id: "recent", label: "Recently Viewed" },
    { id: "enquiries", label: "Enquiries & History", badge: sentEnquiries.length + received.length },
    { id: "settings", label: "Account Settings" },
  ];

  async function runListingAction(id: number, action: string) {
    setMsg("");
    const res = await fetch(`/api/vehicles/${id}/`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    if (res.ok) {
      const data = await res.json();
      setListings((prev) =>
        prev.map((l) => (l.id === id ? { ...l, status: data.status || l.status, rejection_reason: action === "resubmit" ? null : l.rejection_reason } : l))
      );
      setMsg(`Listing updated (${action}).`);
      notifyRealtimeUpdate();
      router.refresh();
    }
  }

  async function deleteListing(id: number) {
    const res = await fetch(`/api/vehicles/${id}/`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) {
      setMsg(data.error || "Could not delete listing.");
      return;
    }
    setListings((prev) => prev.filter((l) => l.id !== id));
    setMsg("Listing deleted.");
    notifyRealtimeUpdate();
  }

  async function saveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    const res = await fetch(`/api/vehicles/${editing.id}/`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "edit",
        priceInr: Number(editPrice),
        description: editDesc,
      }),
    });
    if (res.ok) {
      setListings((prev) =>
        prev.map((l) =>
          l.id === editing.id ? { ...l, price_inr: Number(editPrice), description: editDesc } : l
        )
      );
      setEditing(null);
      setMsg("Listing updated.");
      notifyRealtimeUpdate();
    }
  }

  async function removeFavourite(vehicleId: number) {
    const res = await fetch("/api/saved-vehicles/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ vehicleId }),
    });
    if (res.ok) {
      setSavedList((prev) => prev.filter((v) => v.id !== vehicleId));
    }
  }

  async function deleteSearch(id: number) {
    const res = await fetch(`/api/saved-searches/?id=${id}`, { method: "DELETE" });
    if (res.ok) setSearches((prev) => prev.filter((s) => s.id !== id));
  }

  async function replyEnquiry(id: number, leadStatus: string) {
    const ownerReply = replyDrafts[id];
    const res = await fetch("/api/enquiries/", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, leadStatus, ownerReply }),
    });
    if (res.ok) {
      setReceived((prev) =>
        prev.map((e) => (e.id === id ? { ...e, lead_status: leadStatus, owner_reply: ownerReply ?? e.owner_reply } : e))
      );
      setMsg("Enquiry reply saved.");
    }
  }

  return (
    <DashboardShell
      title="Customer Dashboard"
      roleLabel="Customer Account"
      userName={user.name}
      navItems={navItems}
      activeTab={tab}
      onTabChange={setTab}
      notificationsCount={notifications.filter((n) => !n.is_read).length}
      headerExtras={
        <button
          type="button"
          onClick={() => setTab("add")}
          className="px-3 py-1.5 rounded-md bg-[#FF6B00] text-white text-xs font-semibold cursor-pointer"
        >
          + Add Vehicle
        </button>
      }
    >
      {msg && (
        <div className="mb-4 p-3 rounded-md bg-blue-50 border border-blue-200 text-xs text-[#0B2D6B] font-medium">
          {msg}
        </div>
      )}

      {tab === "overview" && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div className="bg-white border border-[#E4E7EC] rounded-lg p-4 sm:p-5">
              <p className="text-xs text-[#667085]">My Vehicle Listings</p>
              <p className="text-2xl font-extrabold text-[#0B2D6B] mt-1 tabular-nums">{listings.length}</p>
            </div>
            <div className="bg-white border border-[#E4E7EC] rounded-lg p-4 sm:p-5">
              <p className="text-xs text-[#667085]">Saved Vehicles</p>
              <p className="text-2xl font-extrabold text-[#FF6B00] mt-1 tabular-nums">{savedList.length}</p>
            </div>
            <div className="bg-white border border-[#E4E7EC] rounded-lg p-4 sm:p-5">
              <p className="text-xs text-[#667085]">Recently Viewed</p>
              <p className="text-2xl font-extrabold text-[#00A3FF] mt-1 tabular-nums">{recentlyViewed.length}</p>
            </div>
            <div className="bg-white border border-[#E4E7EC] rounded-lg p-4 sm:p-5">
              <p className="text-xs text-[#667085]">Total Enquiries</p>
              <p className="text-2xl font-extrabold text-emerald-600 mt-1 tabular-nums">
                {sentEnquiries.length + received.length}
              </p>
            </div>
          </div>

          <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-bold text-[#0B2D6B] font-heading">
                Welcome, {user.name}
              </h2>
              <p className="text-xs sm:text-sm text-[#667085] mt-0.5">
                Use this single dashboard to save vehicles, track enquiries, and submit or manage your own vehicles for free.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
              <Link href="/vehicles/" className="px-4 py-2 rounded-md border border-[#E4E7EC] text-xs font-semibold text-[#0B2D6B]">
                Browse Vehicles
              </Link>
              <button
                type="button"
                onClick={() => setTab("add")}
                className="px-4 py-2 rounded-md bg-[#FF6B00] text-white text-xs font-semibold cursor-pointer"
              >
                + List a Vehicle Free
              </button>
            </div>
          </div>

          {searches.length > 0 && (
            <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-3">
              <h3 className="text-sm font-bold text-[#0B2D6B]">Saved Searches</h3>
              <div className="space-y-2">
                {searches.map((s) => (
                  <div key={s.id} className="p-3 rounded bg-[#F5F7FA] border border-[#E4E7EC] flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[#0B2D6B] truncate">{s.name}</span>
                    <div className="flex items-center gap-2 shrink-0">
                      <Link href={`/vehicles/?${s.query_string}`} className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#0B2D6B] text-white font-semibold">
                        Open <ExternalLink className="w-3 h-3" />
                      </Link>
                      <button type="button" onClick={() => deleteSearch(s.id)} className="text-red-600 p-1 cursor-pointer">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {(tab === "profile" || tab === "settings") && (
        <AccountSettingsPanel user={user} districts={catalog.districts} />
      )}

      {tab === "add" && (
        <SellVehicleWizard
          categories={catalog.categories}
          brands={catalog.brands}
          models={catalog.models}
          districts={catalog.districts}
          localities={catalog.localities}
          packages={packages}
          user={user}
          freeLaunch={freeLaunch}
        />
      )}

      {tab === "listings" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#0B2D6B] font-heading">My Vehicle Listings ({listings.length})</h2>
            <button type="button" onClick={() => setTab("add")} className="px-3.5 py-2 rounded-md bg-[#FF6B00] text-white text-xs font-semibold cursor-pointer">
              + Add Vehicle
            </button>
          </div>

          {editing && (
            <form onSubmit={saveEdit} className="bg-white border border-[#0B2D6B] rounded-lg p-5 space-y-3">
              <h3 className="text-sm font-bold text-[#0B2D6B]">Edit: {editing.title}</h3>
              <div>
                <label className="block text-xs font-semibold mb-1">Price (INR)</label>
                <input type="number" value={editPrice} onChange={(e) => setEditPrice(e.target.value)} className="w-full sm:w-64 px-3 py-2 text-sm border rounded" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Description</label>
                <textarea rows={3} value={editDesc} onChange={(e) => setEditDesc(e.target.value)} className="w-full px-3 py-2 text-sm border rounded" />
              </div>
              <div className="flex gap-2">
                <button type="submit" className="px-4 py-1.5 rounded bg-[#0B2D6B] text-white text-xs font-semibold cursor-pointer">Save</button>
                <button type="button" onClick={() => setEditing(null)} className="px-4 py-1.5 rounded border text-xs cursor-pointer">Cancel</button>
              </div>
            </form>
          )}

          {listings.length === 0 ? (
            <div className="bg-white border border-[#E4E7EC] rounded-lg p-10 text-center space-y-3">
              <p className="text-sm text-[#667085]">You haven&apos;t submitted any vehicles for sale yet.</p>
              <button type="button" onClick={() => setTab("add")} className="px-4 py-2 rounded-md bg-[#FF6B00] text-white text-xs font-semibold cursor-pointer">
                Submit Your First Vehicle Free
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {listings.map((l) => (
                <div key={l.id} className="bg-white border border-[#E4E7EC] rounded-lg p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                    <img src={l.primary_image || "/vehicles/maruti-swift.webp"} alt={l.title} className="w-20 h-16 sm:w-24 sm:h-18 object-cover rounded border shrink-0" />
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="px-2 py-0.5 rounded bg-[#F5F7FA] border text-[11px] font-bold text-[#0B2D6B]">
                          {statusBadgeLabel(l.status)}
                        </span>
                        <span className="text-[11px] text-[#667085] font-mono">{l.reference_code}</span>
                      </div>
                      <Link href={`/vehicle/${l.slug}/`} className="font-bold text-sm text-[#0B2D6B] hover:underline block truncate">
                        {l.title}
                      </Link>
                      <p className="text-xs text-[#667085]">
                        <strong className="text-[#172033]">{formatINR(l.price_inr)}</strong> · {l.district_name} · Views: {l.views_count}
                      </p>
                      {l.rejection_reason && <p className="text-xs text-red-600">Reason: {l.rejection_reason}</p>}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => { setEditing(l); setEditPrice(String(l.price_inr)); setEditDesc(l.description); }}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border text-xs font-semibold text-[#0B2D6B] cursor-pointer"
                    >
                      <Edit2 className="w-3 h-3" /> Edit
                    </button>
                    {l.status === "active" && (
                      <button type="button" onClick={() => runListingAction(l.id, "pause")} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border text-xs font-semibold cursor-pointer">
                        <PauseCircle className="w-3 h-3" /> Pause
                      </button>
                    )}
                    {l.status === "paused" && (
                      <button type="button" onClick={() => runListingAction(l.id, "resume")} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border text-xs font-semibold text-emerald-700 cursor-pointer">
                        <PlayCircle className="w-3 h-3" /> Resume
                      </button>
                    )}
                    {(l.status === "rejected" || l.status === "draft") && (
                      <button type="button" onClick={() => runListingAction(l.id, "resubmit")} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-[#0B2D6B] text-white text-xs font-semibold cursor-pointer">
                        <RotateCcw className="w-3 h-3" /> Resubmit
                      </button>
                    )}
                    {l.status !== "sold" && (
                      <button type="button" onClick={() => runListingAction(l.id, "mark_sold")} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border text-xs font-semibold text-emerald-700 cursor-pointer">
                        <CheckSquare className="w-3 h-3" /> Sold
                      </button>
                    )}
                    <button type="button" onClick={() => deleteListing(l.id)} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-red-200 text-red-600 text-xs font-semibold cursor-pointer">
                      <Trash2 className="w-3 h-3" /> Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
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
                      <button type="button" onClick={() => removeFavourite(v.id)} className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 cursor-pointer">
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

      {tab === "recent" && (
        <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 sm:p-6 space-y-4">
          <h2 className="text-lg font-bold text-[#0B2D6B] font-heading">Recently Viewed Vehicles</h2>
          {recentlyViewed.length === 0 ? (
            <p className="text-sm text-[#667085]">Vehicles you open while signed in appear here automatically.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {recentlyViewed.map((v) => (
                <Link key={v.id} href={`/vehicle/${v.slug}/`} className="border border-[#E4E7EC] rounded-lg p-3 flex items-center gap-3 hover:border-[#0B2D6B]">
                  <img src={v.primary_image || "/vehicles/maruti-swift.webp"} alt={v.title} className="w-20 h-16 object-cover rounded shrink-0" />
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

      {tab === "enquiries" && (
        <div className="space-y-6">
          <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 sm:p-6 space-y-4">
            <h2 className="text-base font-bold text-[#0B2D6B] font-heading">
              Enquiries Received on Your Vehicles ({received.length})
            </h2>
            {received.length === 0 ? (
              <p className="text-xs text-[#667085]">No buyer enquiries received on your listings yet.</p>
            ) : (
              received.map((e) => (
                <div key={e.id} className="p-4 rounded-lg bg-[#F5F7FA] border border-[#E4E7EC] space-y-2.5 text-xs">
                  <div className="flex flex-wrap justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-[#0B2D6B]">{e.sender_name} · {e.sender_phone}</p>
                      <p className="text-[#667085]">For: {e.vehicle_title || `Listing #${e.target_id}`}</p>
                    </div>
                    <select
                      value={e.lead_status}
                      onChange={(ev) => replyEnquiry(e.id, ev.target.value)}
                      className="px-2.5 py-1 rounded border bg-white font-semibold"
                    >
                      <option value="new">New</option>
                      <option value="contacted">Contacted</option>
                      <option value="in_progress">In Progress</option>
                      <option value="closed">Closed</option>
                    </select>
                  </div>
                  <p className="text-sm text-[#172033]">{e.message}</p>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={replyDrafts[e.id] ?? e.owner_reply ?? ""}
                      onChange={(ev) => setReplyDrafts({ ...replyDrafts, [e.id]: ev.target.value })}
                      placeholder="Write a reply..."
                      className="flex-1 px-3 py-1.5 bg-white border border-[#E4E7EC] rounded"
                    />
                    <button type="button" onClick={() => replyEnquiry(e.id, e.lead_status === "new" ? "contacted" : e.lead_status)} className="px-3 py-1.5 rounded bg-[#0B2D6B] text-white font-semibold cursor-pointer">
                      Reply
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 sm:p-6 space-y-4">
            <h2 className="text-base font-bold text-[#0B2D6B] font-heading">
              Your Sent Enquiries &amp; Contact History ({sentEnquiries.length})
            </h2>
            {sentEnquiries.length === 0 ? (
              <p className="text-xs text-[#667085]">You haven&apos;t sent any enquiries yet.</p>
            ) : (
              sentEnquiries.map((e) => (
                <div key={e.id} className="p-3.5 rounded bg-[#F5F7FA] border border-[#E4E7EC] text-xs space-y-1">
                  <div className="flex justify-between">
                    <span className="font-bold text-[#0B2D6B]">{e.vehicle_title || `${e.target_type} #${e.target_id}`}</span>
                    <span className="text-[#667085]">{formatDate(e.created_at)}</span>
                  </div>
                  <p className="text-[#172033]">{e.message}</p>
                  {e.owner_reply && <p className="text-emerald-700 font-semibold">Reply: {e.owner_reply}</p>}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
