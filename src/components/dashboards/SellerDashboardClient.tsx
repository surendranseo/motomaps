"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Edit2, PauseCircle, PlayCircle, RefreshCw, Sparkles, CheckSquare, Trash2 } from "lucide-react";
import { DashboardShell, type NavItem } from "./DashboardShell";
import { RealMetricsChart } from "./RealMetricsChart";
import { AccountSettingsPanel } from "./AccountSettingsPanel";
import { SellVehicleWizard } from "@/components/sell/SellVehicleWizard";
import { formatINR, formatDate, statusBadgeLabel } from "@/lib/format";

export function SellerDashboardClient({
  user,
  listings: initialListings,
  enquiries: initialEnquiries,
  payments,
  packages,
  notifications,
  catalog,
}: {
  user: any;
  listings: any[];
  enquiries: any[];
  payments: any[];
  packages: any[];
  notifications: any[];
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
  const [enquiries, setEnquiries] = useState(initialEnquiries);
  const [editing, setEditing] = useState<any | null>(null);
  const [editPrice, setEditPrice] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [replyDrafts, setReplyDrafts] = useState<Record<number, string>>({});
  const [msg, setMsg] = useState("");
  const router = useRouter();

  const sellerPkgs = packages.filter((p) => p.target_role === "seller");

  const activeCount = listings.filter((l) => l.status === "active").length;
  const pendingCount = listings.filter((l) => ["submitted", "under_review", "payment_pending"].includes(l.status)).length;
  const expiredCount = listings.filter((l) => l.status === "expired").length;
  const soldCount = listings.filter((l) => l.status === "sold").length;
  const totalViews = listings.reduce((s, l) => s + (l.views_count || 0), 0);
  const totalClicks = listings.reduce((s, l) => s + (l.contact_clicks_count || 0), 0);

  const navItems: NavItem[] = [
    { id: "overview", label: "Overview" },
    { id: "add", label: "Add Vehicle" },
    { id: "listings", label: "My Listings", badge: listings.length },
    { id: "enquiries", label: "Enquiries", badge: enquiries.filter((e) => e.lead_status === "new").length },
    { id: "performance", label: "Performance" },
    { id: "packages", label: "Packages" },
    { id: "payments", label: "Payments" },
    { id: "profile", label: "Profile" },
    { id: "settings", label: "Settings" },
  ];

  async function runAction(id: number, action: string) {
    setMsg("");
    const res = await fetch(`/api/vehicles/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    if (res.ok) {
      const data = await res.json();
      setListings((prev) =>
        prev.map((l) => (l.id === id ? { ...l, status: data.status || l.status } : l))
      );
      setMsg(`Listing updated (${action}).`);
      router.refresh();
    }
  }

  async function promoteListing(id: number) {
    const boostPkg = sellerPkgs.find((p) => p.slug === "featured-seller-boost") || sellerPkgs.find((p) => p.price_inr > 0);
    if (!boostPkg) return;
    const res = await fetch("/api/payments/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        targetType: "vehicle_listing",
        targetId: id,
        packageId: boostPkg.id,
        paymentMethod: "UPI",
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setListings((prev) => prev.map((l) => (l.id === id ? { ...l, is_featured: 1 } : l)));
      setMsg(`Promoted! Invoice ${data.invoiceNumber} processed.`);
      router.refresh();
    }
  }

  async function deleteListing(id: number) {
    const res = await fetch(`/api/vehicles/${id}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) {
      setMsg(data.error || "Could not delete listing.");
      return;
    }
    setListings((prev) => prev.filter((l) => l.id !== id));
    setMsg("Listing deleted.");
  }

  async function saveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    const res = await fetch(`/api/vehicles/${editing.id}`, {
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
        prev.map((l) => (l.id === editing.id ? { ...l, price_inr: Number(editPrice), description: editDesc } : l))
      );
      setEditing(null);
      setMsg("Listing details updated.");
    }
  }

  async function updateEnquiry(id: number, leadStatus: string) {
    const ownerReply = replyDrafts[id];
    const res = await fetch("/api/enquiries", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, leadStatus, ownerReply }),
    });
    if (res.ok) {
      setEnquiries((prev) =>
        prev.map((enq) => (enq.id === id ? { ...enq, lead_status: leadStatus, owner_reply: ownerReply ?? enq.owner_reply } : enq))
      );
      setMsg("Enquiry updated.");
    }
  }

  const visibleListings =
    statusFilter === "all" ? listings : listings.filter((l) => l.status === statusFilter);

  return (
    <DashboardShell
      title="Individual Seller Dashboard"
      roleLabel="Individual Seller"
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
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: "Total Listings", value: listings.length, color: "text-[#0B2D6B]" },
              { label: "Active Listings", value: activeCount, color: "text-emerald-600" },
              { label: "Pending Review", value: pendingCount, color: "text-[#FF6B00]" },
              { label: "Expired / Sold", value: `${expiredCount} / ${soldCount}`, color: "text-[#667085]" },
              { label: "Total Views", value: totalViews, color: "text-[#0B2D6B]" },
              { label: "Contact Clicks", value: totalClicks, color: "text-[#00A3FF]" },
              { label: "Enquiries Received", value: enquiries.length, color: "text-[#FF6B00]" },
              { label: "Invoices Paid", value: payments.length, color: "text-[#0B2D6B]" },
            ].map((m) => (
              <div key={m.label} className="bg-white border border-[#E4E7EC] rounded-lg p-4">
                <p className="text-xs text-[#667085]">{m.label}</p>
                <p className={`text-2xl font-extrabold mt-1 tabular-nums ${m.color}`}>{m.value}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <RealMetricsChart
              title="Views per Listing"
              series={listings.slice(0, 6).map((l) => ({ label: l.title, value: l.views_count || 0 }))}
              color="#0B2D6B"
            />
            <RealMetricsChart
              title="Contact Clicks per Listing"
              series={listings.slice(0, 6).map((l) => ({ label: l.title, value: l.contact_clicks_count || 0 }))}
              color="#FF6B00"
            />
          </div>
        </div>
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
        />
      )}

      {tab === "listings" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-[#0B2D6B] font-heading">My Vehicle Listings</h2>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-1.5 text-xs font-semibold bg-white border border-[#E4E7EC] rounded-md"
            >
              <option value="all">All Statuses</option>
              {["draft", "payment_pending", "submitted", "under_review", "active", "rejected", "expired", "paused", "sold"].map(
                (st) => (
                  <option key={st} value={st}>
                    {statusBadgeLabel(st)}
                  </option>
                )
              )}
            </select>
          </div>

          {editing && (
            <form onSubmit={saveEdit} className="bg-white border border-[#0B2D6B] rounded-lg p-5 space-y-3">
              <h3 className="text-sm font-bold text-[#0B2D6B]">Edit: {editing.title}</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Price (INR)</label>
                  <input type="number" value={editPrice} onChange={(e) => setEditPrice(e.target.value)} className="w-full px-3 py-2 text-sm border rounded" />
                </div>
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

          <div className="space-y-3">
            {visibleListings.map((l) => (
              <div key={l.id} className="bg-white border border-[#E4E7EC] rounded-lg p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-4 min-w-0">
                  <img
                    src={l.primary_image || "/vehicles/maruti-swift.webp"}
                    alt={l.title}
                    className="w-24 h-18 object-cover rounded border shrink-0"
                  />
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-[#F5F7FA] border border-[#E4E7EC] text-[11px] font-bold text-[#0B2D6B]">
                        {statusBadgeLabel(l.status)}
                      </span>
                      {l.is_featured === 1 && (
                        <span className="px-2 py-0.5 rounded bg-[#FF6B00] text-white text-[10px] font-bold">Featured</span>
                      )}
                      <span className="text-[11px] text-[#667085] font-mono">{l.reference_code}</span>
                    </div>
                    <Link href={`/vehicle/${l.slug}/`} className="font-bold text-sm text-[#0B2D6B] hover:underline block truncate">
                      {l.title}
                    </Link>
                    <p className="text-xs text-[#667085]">
                      <strong className="text-[#172033]">{formatINR(l.price_inr)}</strong> · {l.district_name} · Views: {l.views_count} · Clicks: {l.contact_clicks_count}
                    </p>
                    {l.rejection_reason && (
                      <p className="text-xs text-red-600">Rejection reason: {l.rejection_reason}</p>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setEditing(l);
                      setEditPrice(String(l.price_inr));
                      setEditDesc(l.description);
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border text-xs font-semibold text-[#0B2D6B] cursor-pointer"
                  >
                    <Edit2 className="w-3 h-3" /> Edit
                  </button>
                  {l.status === "active" && (
                    <button type="button" onClick={() => runAction(l.id, "pause")} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border text-xs font-semibold cursor-pointer">
                      <PauseCircle className="w-3 h-3" /> Pause
                    </button>
                  )}
                  {l.status === "paused" && (
                    <button type="button" onClick={() => runAction(l.id, "resume")} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border text-xs font-semibold text-emerald-700 cursor-pointer">
                      <PlayCircle className="w-3 h-3" /> Resume
                    </button>
                  )}
                  {l.status !== "sold" && (
                    <button type="button" onClick={() => runAction(l.id, "mark_sold")} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border text-xs font-semibold text-emerald-700 cursor-pointer">
                      <CheckSquare className="w-3 h-3" /> Mark Sold
                    </button>
                  )}
                  <button type="button" onClick={() => runAction(l.id, "renew")} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border text-xs font-semibold cursor-pointer">
                    <RefreshCw className="w-3 h-3" /> Renew
                  </button>
                  {l.is_featured === 0 && l.status !== "sold" && (
                    <button type="button" onClick={() => promoteListing(l.id)} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-[#FF6B00] text-white text-xs font-semibold cursor-pointer">
                      <Sparkles className="w-3 h-3" /> Promote
                    </button>
                  )}
                  <button type="button" onClick={() => deleteListing(l.id)} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-red-200 text-red-600 text-xs font-semibold cursor-pointer">
                    <Trash2 className="w-3 h-3" /> Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "enquiries" && (
        <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-4">
          <h2 className="text-lg font-bold text-[#0B2D6B] font-heading">Buyer Enquiries ({enquiries.length})</h2>
          {enquiries.length === 0 ? (
            <p className="text-sm text-[#667085]">No enquiries received yet.</p>
          ) : (
            enquiries.map((e) => (
              <div key={e.id} className="p-4 rounded-lg bg-[#F5F7FA] border border-[#E4E7EC] space-y-3 text-xs">
                <div className="flex flex-wrap justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-[#0B2D6B]">{e.sender_name} · {e.sender_phone}</p>
                    <p className="text-[#667085]">For: {e.vehicle_title || `Listing #${e.target_id}`}</p>
                  </div>
                  <select
                    value={e.lead_status}
                    onChange={(ev) => updateEnquiry(e.id, ev.target.value)}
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
                    placeholder="Write a reply or note..."
                    className="flex-1 px-3 py-1.5 bg-white border border-[#E4E7EC] rounded"
                  />
                  <button
                    type="button"
                    onClick={() => updateEnquiry(e.id, e.lead_status === "new" ? "contacted" : e.lead_status)}
                    className="px-3 py-1.5 rounded bg-[#0B2D6B] text-white font-semibold cursor-pointer"
                  >
                    Save Reply
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === "performance" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <RealMetricsChart
            title="Real Views by Listing"
            series={listings.map((l) => ({ label: l.title, value: l.views_count || 0 }))}
          />
          <RealMetricsChart
            title="Real Contact Clicks by Listing"
            series={listings.map((l) => ({ label: l.title, value: l.contact_clicks_count || 0 }))}
            color="#FF6B00"
          />
        </div>
      )}

      {tab === "packages" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {sellerPkgs.map((p) => (
            <div key={p.id} className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-3">
              <h3 className="text-base font-bold text-[#0B2D6B] font-heading">{p.name}</h3>
              <p className="text-2xl font-extrabold">{p.price_inr === 0 ? "Free" : formatINR(p.price_inr)}</p>
              <p className="text-xs text-[#667085]">{p.description}</p>
              <button
                type="button"
                onClick={() => setTab("listings")}
                className="w-full py-2 rounded-md bg-[#0B2D6B] text-white text-xs font-semibold cursor-pointer"
              >
                Apply from My Listings
              </button>
            </div>
          ))}
        </div>
      )}

      {tab === "payments" && (
        <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-4">
          <h2 className="text-lg font-bold text-[#0B2D6B] font-heading">Payments &amp; Invoices</h2>
          {payments.length === 0 ? (
            <p className="text-sm text-[#667085]">No paid transactions recorded yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-[#F5F7FA] text-[#667085] uppercase">
                  <tr>
                    <th className="p-3">Invoice #</th>
                    <th className="p-3">Package</th>
                    <th className="p-3">Method</th>
                    <th className="p-3">Total (incl. GST)</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4E7EC]">
                  {payments.map((pay) => (
                    <tr key={pay.id}>
                      <td className="p-3 font-mono font-bold text-[#0B2D6B]">{pay.invoice_number}</td>
                      <td className="p-3">{pay.package_name || pay.target_type}</td>
                      <td className="p-3">{pay.payment_method}</td>
                      <td className="p-3 font-bold tabular-nums">{formatINR(pay.total_inr)}</td>
                      <td className="p-3 capitalize text-emerald-700 font-semibold">{pay.status}</td>
                      <td className="p-3">{formatDate(pay.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {(tab === "profile" || tab === "settings") && (
        <AccountSettingsPanel user={user} districts={catalog.districts} />
      )}
    </DashboardShell>
  );
}
