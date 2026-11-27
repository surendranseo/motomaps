"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { UserPlus, Trash2, Sparkles, CheckSquare, RefreshCw, ShieldCheck } from "lucide-react";
import { DashboardShell, type NavItem } from "./DashboardShell";
import { RealMetricsChart } from "./RealMetricsChart";
import { AccountSettingsPanel } from "./AccountSettingsPanel";
import { SellVehicleWizard } from "@/components/sell/SellVehicleWizard";
import { formatINR, formatDate, statusBadgeLabel } from "@/lib/format";

export function DealerDashboardClient({
  user,
  dealer: initialDealer,
  inventory: initialInventory,
  enquiries: initialEnquiries,
  payments: initialPayments,
  staff: initialStaff,
  packages,
  notifications,
  eventStats,
  catalog,
}: {
  user: any;
  dealer: any;
  inventory: any[];
  enquiries: any[];
  payments: any[];
  staff: any[];
  packages: any[];
  notifications: any[];
  eventStats: { views: number; phoneClicks: number; whatsappClicks: number };
  catalog: {
    categories: any[];
    brands: any[];
    models: any[];
    districts: any[];
    localities: any[];
  };
}) {
  const [tab, setTab] = useState("overview");
  const [dealer, setDealer] = useState(initialDealer);
  const [inventory, setInventory] = useState(initialInventory);
  const [enquiries, setEnquiries] = useState(initialEnquiries);
  const [payments, setPayments] = useState(initialPayments);
  const [staff, setStaff] = useState(initialStaff);
  const [priceEdits, setPriceEdits] = useState<Record<number, string>>({});
  const [msg, setMsg] = useState("");
  const router = useRouter();

  // Dealer profile form state
  const [dName, setDName] = useState(dealer?.name || "");
  const [dType, setDType] = useState(dealer?.dealer_type || "Multi-brand dealers");
  const [dBrands, setDBrands] = useState(dealer?.brands_csv || "");
  const [dDesc, setDDesc] = useState(dealer?.description || "");
  const [dAddress, setDAddress] = useState(dealer?.address || "");
  const [dDistrictId, setDDistrictId] = useState(String(dealer?.district_id || catalog.districts[0]?.id || ""));
  const [dPhone, setDPhone] = useState(dealer?.phone || "");
  const [dHours, setDHours] = useState(dealer?.opening_hours || "");
  const [dWebsite, setDWebsite] = useState(dealer?.website || "");

  // Staff add state
  const [stName, setStName] = useState("");
  const [stEmail, setStEmail] = useState("");
  const [stRole, setStRole] = useState("Sales Executive");
  const [stInv, setStInv] = useState(true);
  const [stLeads, setStLeads] = useState(true);
  const [stBilling, setStBilling] = useState(false);

  const dealerPkgs = packages.filter((p) => p.target_role === "dealer");
  const activeCount = inventory.filter((v) => v.status === "active").length;

  const navItems: NavItem[] = [
    { id: "overview", label: "Overview" },
    { id: "profile", label: "Business Profile" },
    { id: "inventory", label: "Inventory", badge: inventory.length },
    { id: "add", label: "Add Vehicle" },
    { id: "enquiries", label: "Enquiries", badge: enquiries.filter((e) => e.lead_status === "new").length },
    { id: "leads", label: "Leads" },
    { id: "performance", label: "Performance" },
    { id: "subscription", label: "Subscription" },
    { id: "invoices", label: "Invoices" },
    { id: "team", label: "Team" },
    { id: "settings", label: "Settings" },
  ];

  async function saveDealerProfile(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    const res = await fetch("/api/dealers/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: dName,
        dealerType: dType,
        brandsCsv: dBrands,
        description: dDesc,
        address: dAddress,
        districtId: Number(dDistrictId),
        phone: dPhone,
        openingHours: dHours,
        website: dWebsite,
        services: JSON.parse(dealer?.services_json || "[]"),
      }),
    });
    if (res.ok) {
      setDealer({ ...dealer, name: dName });
      setMsg("Dealer storefront profile updated.");
      router.refresh();
    }
  }

  async function updatePrice(id: number) {
    const newPrice = Number(priceEdits[id]);
    if (!newPrice || newPrice <= 0) return;
    const res = await fetch(`/api/vehicles/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "update_price", priceInr: newPrice }),
    });
    if (res.ok) {
      setInventory((prev) => prev.map((v) => (v.id === id ? { ...v, price_inr: newPrice } : v)));
      setMsg("Vehicle price updated.");
    }
  }

  async function runVehicleAction(id: number, action: string) {
    const res = await fetch(`/api/vehicles/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    if (res.ok) {
      const data = await res.json();
      setInventory((prev) => prev.map((v) => (v.id === id ? { ...v, status: data.status || v.status } : v)));
      setMsg(`Inventory item updated (${action}).`);
    }
  }

  async function promoteVehicle(id: number) {
    const boostPkg = packages.find((p) => p.slug === "featured-seller-boost") || packages[0];
    const res = await fetch("/api/payments/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ targetType: "vehicle_listing", targetId: id, packageId: boostPkg.id, paymentMethod: "UPI" }),
    });
    if (res.ok) {
      setInventory((prev) => prev.map((v) => (v.id === id ? { ...v, is_featured: 1 } : v)));
      setMsg("Vehicle promoted to Featured.");
    }
  }

  async function subscribePlan(pkg: any) {
    const res = await fetch("/api/payments/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ targetType: "dealer_subscription", targetId: dealer.id, packageId: pkg.id, paymentMethod: "NetBanking" }),
    });
    const data = await res.json();
    if (res.ok) {
      setDealer({ ...dealer, listing_limit: pkg.listing_limit, package_id: pkg.id });
      setPayments((prev) => [
        {
          id: data.paymentId,
          invoice_number: data.invoiceNumber,
          package_name: pkg.name,
          total_inr: data.totalInr,
          payment_method: "NetBanking",
          status: "paid",
          created_at: new Date().toISOString(),
        },
        ...prev,
      ]);
      setMsg(`Subscribed to ${pkg.name}. Invoice ${data.invoiceNumber} generated.`);
    }
  }

  async function addStaff(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/dealers/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "add_staff",
        name: stName,
        email: stEmail,
        roleTitle: stRole,
        canManageInventory: stInv,
        canManageLeads: stLeads,
        canManageBilling: stBilling,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setStaff((prev) => [
        ...prev,
        {
          id: data.id,
          name: stName,
          email: stEmail,
          role_title: stRole,
          can_manage_inventory: stInv ? 1 : 0,
          can_manage_leads: stLeads ? 1 : 0,
          can_manage_billing: stBilling ? 1 : 0,
        },
      ]);
      setStName("");
      setStEmail("");
      setMsg("Team member added.");
    }
  }

  async function removeStaff(staffId: number) {
    const res = await fetch("/api/dealers/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "remove_staff", staffId }),
    });
    if (res.ok) setStaff((prev) => prev.filter((s) => s.id !== staffId));
  }

  async function updateLeadStatus(id: number, leadStatus: string) {
    const res = await fetch("/api/enquiries", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, leadStatus }),
    });
    if (res.ok) {
      setEnquiries((prev) => prev.map((e) => (e.id === id ? { ...e, lead_status: leadStatus } : e)));
    }
  }

  return (
    <DashboardShell
      title={dealer?.name || "Dealer Dashboard"}
      roleLabel="Vehicle Dealer"
      userName={user.name}
      navItems={navItems}
      activeTab={tab}
      onTabChange={setTab}
      notificationsCount={notifications.filter((n) => !n.is_read).length}
      headerExtras={
        dealer?.slug ? (
          <Link href={`/dealer/${dealer.slug}/`} className="px-3 py-1.5 rounded-md border border-[#E4E7EC] text-xs font-semibold text-[#0B2D6B]">
            Public Showroom →
          </Link>
        ) : null
      }
    >
      {msg && (
        <div className="mb-4 p-3 rounded-md bg-blue-50 border border-blue-200 text-xs text-[#0B2D6B] font-medium">{msg}</div>
      )}

      {tab === "overview" && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-[#E4E7EC] rounded-lg p-5">
              <p className="text-xs text-[#667085]">Active Inventory / Quota</p>
              <p className="text-2xl font-extrabold text-[#0B2D6B] mt-1 tabular-nums">
                {activeCount} / {dealer?.listing_limit || 20}
              </p>
            </div>
            <div className="bg-white border border-[#E4E7EC] rounded-lg p-5">
              <p className="text-xs text-[#667085]">Total Leads &amp; Enquiries</p>
              <p className="text-2xl font-extrabold text-[#FF6B00] mt-1 tabular-nums">{enquiries.length}</p>
            </div>
            <div className="bg-white border border-[#E4E7EC] rounded-lg p-5">
              <p className="text-xs text-[#667085]">Tracked Vehicle Views</p>
              <p className="text-2xl font-extrabold text-[#00A3FF] mt-1 tabular-nums">{eventStats.views}</p>
            </div>
            <div className="bg-white border border-[#E4E7EC] rounded-lg p-5">
              <p className="text-xs text-[#667085]">Calls / WhatsApp Clicks</p>
              <p className="text-2xl font-extrabold text-emerald-600 mt-1 tabular-nums">
                {eventStats.phoneClicks} / {eventStats.whatsappClicks}
              </p>
            </div>
          </div>

          <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <ShieldCheck className={`w-6 h-6 ${dealer?.is_verified ? "text-emerald-600" : "text-slate-400"}`} />
              <div>
                <p className="text-sm font-bold text-[#0B2D6B]">
                  Showroom Approval: <span className="uppercase">{dealer?.approval_status}</span> ·{" "}
                  {dealer?.is_verified ? "Verified Dealer" : "Standard Verification Pending"}
                </p>
                <p className="text-xs text-[#667085]">
                  Manage inventory slots, team permissions, and lead follow-ups directly from this workspace.
                </p>
              </div>
            </div>
            <button type="button" onClick={() => setTab("add")} className="px-4 py-2 rounded-md bg-[#FF6B00] text-white text-xs font-semibold cursor-pointer">
              + Add Inventory Vehicle
            </button>
          </div>

          <RealMetricsChart
            title="Inventory Views Breakdown"
            series={inventory.slice(0, 6).map((v) => ({ label: v.title, value: v.views_count || 0 }))}
          />
        </div>
      )}

      {tab === "profile" && (
        <form onSubmit={saveDealerProfile} className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-4">
          <h2 className="text-lg font-bold text-[#0B2D6B] font-heading">Dealership Business Profile</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">Showroom Name</label>
              <input type="text" required value={dName} onChange={(e) => setDName(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">Dealer Category</label>
              <select value={dType} onChange={(e) => setDType(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md bg-white">
                <option>New car dealers</option>
                <option>Used car dealers</option>
                <option>Bike dealers</option>
                <option>EV dealers</option>
                <option>Commercial vehicle dealers</option>
                <option>Tractor dealers</option>
                <option>Multi-brand dealers</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">Brands Handled</label>
              <input type="text" value={dBrands} onChange={(e) => setDBrands(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">District</label>
              <select value={dDistrictId} onChange={(e) => setDDistrictId(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md bg-white">
                {catalog.districts.map((d) => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">Phone</label>
              <input type="tel" value={dPhone} onChange={(e) => setDPhone(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">Opening Hours</label>
              <input type="text" value={dHours} onChange={(e) => setDHours(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">Showroom Address</label>
            <input type="text" value={dAddress} onChange={(e) => setDAddress(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">Website URL</label>
            <input type="text" value={dWebsite} onChange={(e) => setDWebsite(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">Description</label>
            <textarea rows={3} value={dDesc} onChange={(e) => setDDesc(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md" />
          </div>
          <button type="submit" className="px-5 py-2.5 rounded-md bg-[#0B2D6B] text-white text-sm font-semibold cursor-pointer">
            Save Dealer Profile
          </button>
        </form>
      )}

      {tab === "inventory" && (
        <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#0B2D6B] font-heading">Showroom Inventory ({inventory.length})</h2>
            <button type="button" onClick={() => setTab("add")} className="px-3.5 py-2 rounded-md bg-[#FF6B00] text-white text-xs font-semibold cursor-pointer">
              + Add Vehicle
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#F5F7FA] text-[#667085] uppercase">
                <tr>
                  <th className="p-3">Vehicle</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Update Price (₹)</th>
                  <th className="p-3">Views / Clicks</th>
                  <th className="p-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E7EC]">
                {inventory.map((v) => (
                  <tr key={v.id}>
                    <td className="p-3">
                      <Link href={`/vehicle/${v.slug}/`} className="font-bold text-[#0B2D6B] hover:underline">{v.title}</Link>
                      <p className="text-[11px] text-[#667085]">{v.reference_code}</p>
                    </td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded bg-[#F5F7FA] border font-semibold">{statusBadgeLabel(v.status)}</span>
                    </td>
                    <td className="p-3">
                      <div className="flex items-center gap-1">
                        <input
                          type="number"
                          value={priceEdits[v.id] ?? String(v.price_inr)}
                          onChange={(e) => setPriceEdits({ ...priceEdits, [v.id]: e.target.value })}
                          className="w-24 px-2 py-1 border rounded text-xs"
                        />
                        <button type="button" onClick={() => updatePrice(v.id)} className="px-2 py-1 rounded bg-[#0B2D6B] text-white text-[11px] cursor-pointer">
                          Save
                        </button>
                      </div>
                    </td>
                    <td className="p-3 tabular-nums">{v.views_count} / {v.contact_clicks_count}</td>
                    <td className="p-3 flex flex-wrap gap-1.5">
                      {v.status !== "sold" && (
                        <button type="button" onClick={() => runVehicleAction(v.id, "mark_sold")} className="inline-flex items-center gap-1 px-2 py-1 border rounded text-emerald-700 cursor-pointer">
                          <CheckSquare className="w-3 h-3" /> Sold
                        </button>
                      )}
                      <button type="button" onClick={() => runVehicleAction(v.id, "renew")} className="inline-flex items-center gap-1 px-2 py-1 border rounded cursor-pointer">
                        <RefreshCw className="w-3 h-3" /> Renew
                      </button>
                      {v.is_featured === 0 && (
                        <button type="button" onClick={() => promoteVehicle(v.id)} className="inline-flex items-center gap-1 px-2 py-1 bg-[#FF6B00] text-white rounded cursor-pointer">
                          <Sparkles className="w-3 h-3" /> Promote
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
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

      {(tab === "enquiries" || tab === "leads") && (
        <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-4">
          <h2 className="text-lg font-bold text-[#0B2D6B] font-heading">Showroom Leads &amp; Enquiries ({enquiries.length})</h2>
          {enquiries.length === 0 ? (
            <p className="text-sm text-[#667085]">No buyer leads recorded yet.</p>
          ) : (
            <div className="space-y-3">
              {enquiries.map((e) => (
                <div key={e.id} className="p-4 rounded-lg bg-[#F5F7FA] border border-[#E4E7EC] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div>
                    <p className="text-sm font-bold text-[#0B2D6B]">{e.sender_name} · {e.sender_phone}</p>
                    <p className="text-[#667085]">{e.vehicle_title || "Showroom Enquiry"} · {formatDate(e.created_at)}</p>
                    <p className="text-[#172033] mt-1">{e.message}</p>
                  </div>
                  <select
                    value={e.lead_status}
                    onChange={(ev) => updateLeadStatus(e.id, ev.target.value)}
                    className="px-3 py-1.5 rounded bg-white border border-[#E4E7EC] font-semibold"
                  >
                    <option value="new">New</option>
                    <option value="contacted">Contacted</option>
                    <option value="in_progress">In Progress</option>
                    <option value="closed">Closed</option>
                  </select>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === "performance" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <RealMetricsChart
            title="Interaction Breakdown"
            series={[
              { label: "Vehicle Views", value: eventStats.views },
              { label: "Phone Reveals", value: eventStats.phoneClicks },
              { label: "WhatsApp Clicks", value: eventStats.whatsappClicks },
              { label: "Form Enquiries", value: enquiries.length },
            ]}
            color="#00A3FF"
          />
          <RealMetricsChart
            title="Top Inventory Views"
            series={inventory.slice(0, 6).map((v) => ({ label: v.title, value: v.views_count || 0 }))}
            color="#0B2D6B"
          />
        </div>
      )}

      {tab === "subscription" && (
        <div className="space-y-5">
          <div className="bg-white border border-[#E4E7EC] rounded-lg p-5">
            <h2 className="text-base font-bold text-[#0B2D6B] font-heading">Current Quota Usage</h2>
            <p className="text-sm text-[#667085] mt-1">
              Active slots used: <strong>{activeCount}</strong> of <strong>{dealer?.listing_limit || 20}</strong>
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {dealerPkgs.map((p) => (
              <div key={p.id} className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-3">
                <h3 className="text-lg font-bold text-[#0B2D6B] font-heading">{p.name}</h3>
                <p className="text-2xl font-extrabold">{formatINR(p.price_inr)} <span className="text-xs font-normal text-[#667085]">/ {p.duration_days} days</span></p>
                <p className="text-xs text-[#667085]">{p.description}</p>
                <button
                  type="button"
                  onClick={() => subscribePlan(p)}
                  className="px-4 py-2 rounded-md bg-[#FF6B00] text-white text-xs font-semibold cursor-pointer"
                >
                  Activate / Renew Plan
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "invoices" && (
        <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-4">
          <h2 className="text-lg font-bold text-[#0B2D6B] font-heading">Dealer Invoices</h2>
          {payments.length === 0 ? (
            <p className="text-sm text-[#667085]">No invoices yet.</p>
          ) : (
            <table className="w-full text-xs text-left">
              <thead className="bg-[#F5F7FA] text-[#667085] uppercase">
                <tr>
                  <th className="p-3">Invoice</th>
                  <th className="p-3">Plan</th>
                  <th className="p-3">Total (incl. GST)</th>
                  <th className="p-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {payments.map((pay) => (
                  <tr key={pay.id}>
                    <td className="p-3 font-mono font-bold text-[#0B2D6B]">{pay.invoice_number}</td>
                    <td className="p-3">{pay.package_name || pay.target_type}</td>
                    <td className="p-3 font-bold">{formatINR(pay.total_inr)}</td>
                    <td className="p-3">{formatDate(pay.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {tab === "team" && (
        <div className="space-y-6">
          <form onSubmit={addStaff} className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-4">
            <h2 className="text-base font-bold text-[#0B2D6B] font-heading flex items-center gap-2">
              <UserPlus className="w-4 h-4 text-[#FF6B00]" />
              Add Showroom Team Member (Limited Permissions)
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input type="text" required value={stName} onChange={(e) => setStName(e.target.value)} placeholder="Staff Name" className="px-3 py-2 text-sm border rounded-md" />
              <input type="email" required value={stEmail} onChange={(e) => setStEmail(e.target.value)} placeholder="Staff Email" className="px-3 py-2 text-sm border rounded-md" />
              <input type="text" value={stRole} onChange={(e) => setStRole(e.target.value)} placeholder="Role Title" className="px-3 py-2 text-sm border rounded-md" />
            </div>
            <div className="flex flex-wrap gap-4 text-xs">
              <label className="flex items-center gap-1.5"><input type="checkbox" checked={stInv} onChange={(e) => setStInv(e.target.checked)} /> Manage Inventory</label>
              <label className="flex items-center gap-1.5"><input type="checkbox" checked={stLeads} onChange={(e) => setStLeads(e.target.checked)} /> View &amp; Update Leads</label>
              <label className="flex items-center gap-1.5"><input type="checkbox" checked={stBilling} onChange={(e) => setStBilling(e.target.checked)} /> View Billing</label>
            </div>
            <button type="submit" className="px-4 py-2 rounded-md bg-[#0B2D6B] text-white text-xs font-semibold cursor-pointer">
              Add Staff Member
            </button>
          </form>

          <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-3">
            <h3 className="text-sm font-bold text-[#0B2D6B]">Active Team ({staff.length})</h3>
            {staff.map((s) => (
              <div key={s.id} className="p-3 rounded bg-[#F5F7FA] border border-[#E4E7EC] flex items-center justify-between text-xs">
                <div>
                  <p className="font-bold text-[#0B2D6B]">{s.name} ({s.role_title})</p>
                  <p className="text-[#667085]">
                    {s.email} · Permissions: {s.can_manage_inventory ? "Inventory " : ""}
                    {s.can_manage_leads ? "Leads " : ""}
                    {s.can_manage_billing ? "Billing" : ""}
                  </p>
                </div>
                <button type="button" onClick={() => removeStaff(s.id)} className="p-1.5 text-red-600 cursor-pointer">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "settings" && <AccountSettingsPanel user={user} districts={catalog.districts} />}
    </DashboardShell>
  );
}
