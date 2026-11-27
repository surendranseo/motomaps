"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Upload, Trash2, CheckSquare, PauseCircle, PlayCircle, RotateCcw, Sparkles } from "lucide-react";
import { DashboardShell, type NavItem } from "./DashboardShell";
import { RealMetricsChart } from "./RealMetricsChart";
import { AccountSettingsPanel } from "./AccountSettingsPanel";
import { SellVehicleWizard } from "@/components/sell/SellVehicleWizard";
import { notifyRealtimeUpdate } from "@/components/common/RealtimeSync";
import { formatINR, formatDate, statusBadgeLabel } from "@/lib/format";

export function BusinessDashboardClient({
  user,
  business,
  dealer,
  inventory: initialInventory,
  businessCategories,
  districts,
  localities,
  enquiries: initialEnquiries,
  packages,
  freeLaunch = true,
  eventStats,
  catalog,
}: {
  user: any;
  business: any;
  dealer: any;
  inventory: any[];
  businessCategories: { id: number; name: string; slug: string }[];
  districts: { id: number; name: string }[];
  localities: { id: number; districtId: number; name: string }[];
  enquiries: any[];
  packages: any[];
  freeLaunch?: boolean;
  eventStats: { profileViews: number; callClicks: number; whatsappClicks: number; vehicleViews: number };
  catalog: { categories: any[]; brands: any[]; models: any[]; districts: any[]; localities: any[] };
}) {
  const [tab, setTab] = useState("overview");
  const [inventory, setInventory] = useState(initialInventory);
  const [enquiries, setEnquiries] = useState(initialEnquiries);

  useEffect(() => setInventory(initialInventory), [initialInventory]);
  useEffect(() => setEnquiries(initialEnquiries), [initialEnquiries]);
  const [priceEdits, setPriceEdits] = useState<Record<number, string>>({});
  const [replyDrafts, setReplyDrafts] = useState<Record<number, string>>({});
  const [msg, setMsg] = useState("");
  const router = useRouter();

  const activeProfile = business || dealer;
  const [name, setName] = useState(activeProfile?.name || "");
  const [categoryId, setCategoryId] = useState(
    String(business?.category_id || businessCategories.find((c) => c.slug === "vehicle-dealerships")?.id || businessCategories[0]?.id || "")
  );
  const [dealerType, setDealerType] = useState(dealer?.dealer_type || "Multi-brand dealers");
  const [brandsCsv, setBrandsCsv] = useState(dealer?.brands_csv || "");
  const [districtId, setDistrictId] = useState(String(activeProfile?.district_id || districts[0]?.id || ""));
  const [localityId, setLocalityId] = useState(String(activeProfile?.locality_id || ""));
  const [phone, setPhone] = useState(activeProfile?.phone || "");
  const [whatsapp, setWhatsapp] = useState(activeProfile?.whatsapp || "");
  const [email, setEmail] = useState(business?.email || user.email || "");
  const [website, setWebsite] = useState(activeProfile?.website || "");
  const [address, setAddress] = useState(activeProfile?.address || "");
  const [workingHours, setWorkingHours] = useState(business?.working_hours || dealer?.opening_hours || "Mon-Sat: 9:00 AM - 8:00 PM");
  const [description, setDescription] = useState(activeProfile?.description || "");
  const [servicesText, setServicesText] = useState((activeProfile?.services || []).join(", "));
  const [logoUrl, setLogoUrl] = useState(activeProfile?.logo_url || "");
  const [coverUrl, setCoverUrl] = useState(activeProfile?.cover_url || "");
  const [gallery, setGallery] = useState<string[]>(activeProfile?.gallery || []);

  const selectedBizCat = businessCategories.find((c) => String(c.id) === categoryId);
  const isDealershipOrRental =
    Boolean(dealer) ||
    selectedBizCat?.slug === "vehicle-dealerships" ||
    selectedBizCat?.slug === "car-rental" ||
    selectedBizCat?.slug === "bike-rental" ||
    inventory.length > 0;

  const navItems: NavItem[] = [
    { id: "overview", label: "Overview" },
    { id: "profile", label: "Business Profile" },
    { id: "media", label: "Logo & Photos" },
    ...(isDealershipOrRental
      ? [
          { id: "inventory", label: "Vehicle Inventory", badge: inventory.length },
          { id: "add-vehicle", label: "Add Vehicle" },
        ]
      : [{ id: "add-vehicle", label: "List a Vehicle (Optional)" }]),
    { id: "enquiries", label: "Enquiries", badge: enquiries.filter((e) => e.lead_status === "new").length },
    { id: "plan", label: "Upgrade Plan" },
    { id: "settings", label: "Account Settings" },
  ];

  async function saveProfile(e?: React.FormEvent) {
    if (e) e.preventDefault();
    setMsg("");
    const services = servicesText
      .split(",")
      .map((s: string) => s.trim())
      .filter(Boolean);

    const res = await fetch("/api/businesses/", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        categoryId: Number(categoryId),
        dealerType,
        brandsCsv,
        districtId: Number(districtId),
        localityId: localityId ? Number(localityId) : null,
        phone,
        whatsapp,
        email,
        website,
        address,
        workingHours,
        description,
        services,
        logoUrl,
        coverUrl,
        gallery,
      }),
    });
    if (res.ok) {
      setMsg("Business profile updated successfully.");
      notifyRealtimeUpdate();
      router.refresh();
    } else {
      const data = await res.json();
      setMsg(data.error || "Could not update business profile.");
    }
  }

  async function uploadAsset(file: File, target: "logo" | "cover" | "gallery") {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("folder", "businesses");
    const res = await fetch("/api/upload/", { method: "POST", body: fd });
    const data = await res.json();
    if (!res.ok) {
      setMsg(data.error || "Upload failed");
      return;
    }
    if (target === "logo") setLogoUrl(data.filePath);
    else if (target === "cover") setCoverUrl(data.filePath);
    else setGallery((prev) => [...prev, data.filePath]);
    setMsg("Photo uploaded. Click Save Changes to persist.");
  }

  async function updateVehiclePrice(id: number) {
    const priceInr = Number(priceEdits[id]);
    if (!priceInr || priceInr <= 0) return;
    const res = await fetch(`/api/vehicles/${id}/`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "update_price", priceInr }),
    });
    if (res.ok) {
      setInventory((prev) => prev.map((v) => (v.id === id ? { ...v, price_inr: priceInr } : v)));
      setMsg("Vehicle price updated.");
      notifyRealtimeUpdate();
    }
  }

  async function runVehicleAction(id: number, action: string) {
    const res = await fetch(`/api/vehicles/${id}/`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    if (res.ok) {
      const data = await res.json();
      setInventory((prev) => prev.map((v) => (v.id === id ? { ...v, status: data.status || v.status, rejection_reason: action === "resubmit" ? null : v.rejection_reason } : v)));
      setMsg(`Listing ${action} complete.`);
      notifyRealtimeUpdate();
    }
  }

  async function deleteVehicle(id: number) {
    const res = await fetch(`/api/vehicles/${id}/`, { method: "DELETE" });
    if (res.ok) {
      setInventory((prev) => prev.filter((v) => v.id !== id));
      setMsg("Listing deleted.");
      notifyRealtimeUpdate();
    }
  }

  async function updateEnquiry(id: number, leadStatus: string) {
    const ownerReply = replyDrafts[id];
    const res = await fetch("/api/enquiries/", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, leadStatus, ownerReply }),
    });
    if (res.ok) {
      setEnquiries((prev) =>
        prev.map((e) => (e.id === id ? { ...e, lead_status: leadStatus, owner_reply: ownerReply ?? e.owner_reply } : e))
      );
      setMsg("Enquiry updated.");
    }
  }

  const publicProfileHref = dealer?.slug
    ? `/dealer/${dealer.slug}/`
    : business?.slug
      ? `/business/${business.slug}/`
      : null;

  return (
    <DashboardShell
      title={activeProfile?.name || "Business Dashboard"}
      roleLabel={isDealershipOrRental ? "Business · Dealership" : "Business · Automotive Service"}
      userName={user.name}
      navItems={navItems}
      activeTab={tab}
      onTabChange={setTab}
      headerExtras={
        publicProfileHref ? (
          <Link href={publicProfileHref} className="hidden sm:inline-block px-3 py-1.5 rounded-md border border-[#E4E7EC] text-xs font-semibold text-[#0B2D6B]">
            View Public Profile →
          </Link>
        ) : null
      }
    >
      {msg && (
        <div className="mb-4 p-3 rounded-md bg-blue-50 border border-blue-200 text-xs text-[#0B2D6B] font-medium">
          {msg}
        </div>
      )}

      {tab === "overview" && (
        <div className="space-y-6">
          <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex flex-wrap items-center justify-between gap-2">
            <span>
              <strong>Free Launch Active:</strong> All profile features, inventory listings, and customer enquiries are 100% free.
            </span>
            <span className="font-semibold uppercase text-emerald-700">
              Status: {activeProfile?.approval_status || "approved"}
            </span>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div className="bg-white border border-[#E4E7EC] rounded-lg p-4 sm:p-5">
              <p className="text-xs text-[#667085]">Profile Views</p>
              <p className="text-2xl font-extrabold text-[#0B2D6B] mt-1 tabular-nums">{eventStats.profileViews}</p>
            </div>
            <div className="bg-white border border-[#E4E7EC] rounded-lg p-4 sm:p-5">
              <p className="text-xs text-[#667085]">Call Clicks</p>
              <p className="text-2xl font-extrabold text-[#00A3FF] mt-1 tabular-nums">{eventStats.callClicks}</p>
            </div>
            <div className="bg-white border border-[#E4E7EC] rounded-lg p-4 sm:p-5">
              <p className="text-xs text-[#667085]">WhatsApp Clicks</p>
              <p className="text-2xl font-extrabold text-emerald-600 mt-1 tabular-nums">{eventStats.whatsappClicks}</p>
            </div>
            <div className="bg-white border border-[#E4E7EC] rounded-lg p-4 sm:p-5">
              <p className="text-xs text-[#667085]">Enquiries</p>
              <p className="text-2xl font-extrabold text-[#FF6B00] mt-1 tabular-nums">{enquiries.length}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <RealMetricsChart
              title="Business Reach & Contact Events"
              series={[
                { label: "Profile Views", value: eventStats.profileViews },
                { label: "Vehicle Views", value: eventStats.vehicleViews },
                { label: "Call Clicks", value: eventStats.callClicks },
                { label: "WhatsApp Clicks", value: eventStats.whatsappClicks },
                { label: "Enquiries", value: enquiries.length },
              ]}
              color="#0B2D6B"
            />
            {isDealershipOrRental && (
              <RealMetricsChart
                title="Top Inventory Views"
                series={inventory.slice(0, 6).map((v) => ({ label: v.title, value: v.views_count || 0 }))}
                color="#FF6B00"
              />
            )}
          </div>
        </div>
      )}

      {tab === "profile" && (
        <form onSubmit={saveProfile} className="bg-white border border-[#E4E7EC] rounded-lg p-5 sm:p-6 space-y-4">
          <h2 className="text-lg font-bold text-[#0B2D6B] font-heading">Business Profile Management</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">Business Name</label>
              <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className="w-full px-3 py-2 text-sm border rounded-md" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">Business Category</label>
              <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="w-full px-3 py-2 text-sm border rounded-md bg-white">
                {businessCategories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            {isDealershipOrRental && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">Dealer Type</label>
                  <select value={dealerType} onChange={(e) => setDealerType(e.target.value)} className="w-full px-3 py-2 text-sm border rounded-md bg-white">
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
                  <input type="text" value={brandsCsv} onChange={(e) => setBrandsCsv(e.target.value)} placeholder="Maruti Suzuki, Hyundai, Tata..." className="w-full px-3 py-2 text-sm border rounded-md" />
                </div>
              </>
            )}
            <div>
              <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">District</label>
              <select value={districtId} onChange={(e) => { setDistrictId(e.target.value); setLocalityId(""); }} className="w-full px-3 py-2 text-sm border rounded-md bg-white">
                {districts.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">Locality</label>
              <select value={localityId} onChange={(e) => setLocalityId(e.target.value)} className="w-full px-3 py-2 text-sm border rounded-md bg-white">
                <option value="">All</option>
                {localities.filter((l) => String(l.districtId) === districtId).map((l) => (
                  <option key={l.id} value={l.id}>{l.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">Phone Number</label>
              <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full px-3 py-2 text-sm border rounded-md" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">WhatsApp Number</label>
              <input type="tel" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} className="w-full px-3 py-2 text-sm border rounded-md" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">Working Hours</label>
              <input type="text" value={workingHours} onChange={(e) => setWorkingHours(e.target.value)} className="w-full px-3 py-2 text-sm border rounded-md" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">Website</label>
              <input type="text" value={website} onChange={(e) => setWebsite(e.target.value)} className="w-full px-3 py-2 text-sm border rounded-md" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">Street Address</label>
            <input type="text" value={address} onChange={(e) => setAddress(e.target.value)} className="w-full px-3 py-2 text-sm border rounded-md" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">Services Offered (comma-separated)</label>
            <input type="text" value={servicesText} onChange={(e) => setServicesText(e.target.value)} className="w-full px-3 py-2 text-sm border rounded-md" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">Business Description</label>
            <textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} className="w-full px-3 py-2 text-sm border rounded-md" />
          </div>
          <button type="submit" className="px-5 py-2.5 rounded-md bg-[#0B2D6B] text-white text-sm font-semibold cursor-pointer">
            Save Business Profile
          </button>
        </form>
      )}

      {tab === "media" && (
        <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 sm:p-6 space-y-6">
          <h2 className="text-lg font-bold text-[#0B2D6B] font-heading">Business Logo &amp; Photos</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="border rounded-lg p-4 space-y-2">
              <p className="text-xs font-bold">Business Logo</p>
              {logoUrl && <img src={logoUrl} alt="Logo" className="w-16 h-16 object-contain border rounded p-1" />}
              <input type="file" accept="image/*" onChange={(e) => e.target.files?.[0] && uploadAsset(e.target.files[0], "logo")} className="text-xs w-full" />
            </div>
            <div className="border rounded-lg p-4 space-y-2">
              <p className="text-xs font-bold">Cover Banner Photo</p>
              {coverUrl && <img src={coverUrl} alt="Cover" className="w-full h-24 object-cover border rounded" />}
              <input type="file" accept="image/*" onChange={(e) => e.target.files?.[0] && uploadAsset(e.target.files[0], "cover")} className="text-xs w-full" />
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-bold">Showroom / Workshop Gallery</p>
            <label className="inline-flex items-center gap-2 px-3 py-2 rounded border bg-[#F5F7FA] text-xs font-semibold cursor-pointer">
              <Upload className="w-4 h-4 text-[#FF6B00]" />
              Add Gallery Photo
              <input type="file" accept="image/*" onChange={(e) => e.target.files?.[0] && uploadAsset(e.target.files[0], "gallery")} className="hidden" />
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              {gallery.map((g, i) => (
                <div key={i} className="relative border rounded overflow-hidden">
                  <img src={g} alt="" className="aspect-[4/3] w-full object-cover" />
                  <button
                    type="button"
                    onClick={() => setGallery((prev) => prev.filter((_, idx) => idx !== i))}
                    className="absolute top-1 right-1 p-1 bg-white rounded text-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
          <button type="button" onClick={() => saveProfile()} className="px-5 py-2.5 rounded-md bg-[#FF6B00] text-white text-sm font-semibold cursor-pointer">
            Save Media Changes
          </button>
        </div>
      )}

      {tab === "inventory" && (
        <div className="bg-white border border-[#E4E7EC] rounded-lg p-4 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-[#0B2D6B] font-heading">Vehicle Inventory ({inventory.length})</h2>
            <button type="button" onClick={() => setTab("add-vehicle")} className="px-3.5 py-2 rounded-md bg-[#FF6B00] text-white text-xs font-semibold cursor-pointer">
              + Add Vehicle
            </button>
          </div>

          {inventory.length === 0 ? (
            <p className="text-sm text-[#667085] py-6">No vehicles listed yet. Add inventory for free.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-xs text-left">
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
                          <button type="button" onClick={() => updateVehiclePrice(v.id)} className="px-2 py-1 rounded bg-[#0B2D6B] text-white text-[11px] cursor-pointer">
                            Save
                          </button>
                        </div>
                      </td>
                      <td className="p-3 tabular-nums">{v.views_count} / {v.contact_clicks_count}</td>
                      <td className="p-3 flex flex-wrap gap-1.5">
                        {v.status === "active" && (
                          <button type="button" onClick={() => runVehicleAction(v.id, "pause")} className="inline-flex items-center gap-1 px-2 py-1 border rounded cursor-pointer">
                            <PauseCircle className="w-3 h-3" /> Pause
                          </button>
                        )}
                        {v.status === "paused" && (
                          <button type="button" onClick={() => runVehicleAction(v.id, "resume")} className="inline-flex items-center gap-1 px-2 py-1 border rounded text-emerald-700 cursor-pointer">
                            <PlayCircle className="w-3 h-3" /> Resume
                          </button>
                        )}
                        {(v.status === "rejected" || v.status === "draft") && (
                          <button type="button" onClick={() => runVehicleAction(v.id, "resubmit")} className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#0B2D6B] text-white cursor-pointer">
                            <RotateCcw className="w-3 h-3" /> Resubmit
                          </button>
                        )}
                        {v.status !== "sold" && (
                          <button type="button" onClick={() => runVehicleAction(v.id, "mark_sold")} className="inline-flex items-center gap-1 px-2 py-1 border rounded text-emerald-700 cursor-pointer">
                            <CheckSquare className="w-3 h-3" /> Sold
                          </button>
                        )}
                        <button type="button" onClick={() => deleteVehicle(v.id)} className="inline-flex items-center gap-1 px-2 py-1 border border-red-200 text-red-600 rounded cursor-pointer">
                          <Trash2 className="w-3 h-3" /> Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {tab === "add-vehicle" && (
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

      {tab === "enquiries" && (
        <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 sm:p-6 space-y-4">
          <h2 className="text-lg font-bold text-[#0B2D6B] font-heading">Customer Enquiries ({enquiries.length})</h2>
          {enquiries.length === 0 ? (
            <p className="text-sm text-[#667085]">No enquiries received yet.</p>
          ) : (
            enquiries.map((e) => (
              <div key={e.id} className="p-4 rounded-lg bg-[#F5F7FA] border border-[#E4E7EC] space-y-2.5 text-xs">
                <div className="flex flex-wrap justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-[#0B2D6B]">{e.sender_name} · {e.sender_phone}</p>
                    <p className="text-[#667085]">{e.vehicle_title || "Business / Service Enquiry"} · {formatDate(e.created_at)}</p>
                  </div>
                  <select
                    value={e.lead_status}
                    onChange={(ev) => updateEnquiry(e.id, ev.target.value)}
                    className="px-2.5 py-1 rounded bg-white border font-semibold"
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
                    placeholder="Add response note..."
                    className="flex-1 px-3 py-1.5 bg-white border rounded"
                  />
                  <button type="button" onClick={() => updateEnquiry(e.id, e.lead_status === "new" ? "contacted" : e.lead_status)} className="px-3 py-1.5 rounded bg-[#0B2D6B] text-white font-semibold cursor-pointer">
                    Save
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === "plan" && (
        <div className="space-y-6">
          <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-5 sm:p-6 space-y-2">
            <div className="flex items-center gap-2 text-emerald-800 font-bold text-base">
              <Sparkles className="w-5 h-5 text-[#FF6B00]" />
              Free Launch Plan Active — ₹0 / Month
            </div>
            <p className="text-xs sm:text-sm text-emerald-900">
              During MotorMap&apos;s Tamil Nadu launch phase, all dealer storefronts, business profiles, unlimited vehicle listings, and customer enquiries are completely free. Upgrade plans and sponsored placements will be activated in a future phase.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 opacity-80">
            {packages
              .filter((p) => p.target_role === "business" || p.target_role === "dealer")
              .filter((p) => p.price_inr > 0)
              .map((p) => (
                <div key={p.id} className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-bold text-[#0B2D6B] font-heading">{p.name}</h3>
                    <span className="px-2 py-0.5 rounded bg-[#F5F7FA] border text-[10px] font-semibold text-[#667085]">
                      Future Plan (Inactive)
                    </span>
                  </div>
                  <p className="text-xl font-extrabold text-[#172033]">{formatINR(p.price_inr)} <span className="text-xs font-normal text-[#667085]">/ {p.duration_days} days</span></p>
                  <p className="text-xs text-[#667085]">{p.description}</p>
                  <button
                    type="button"
                    disabled
                    className="w-full py-2 rounded-md bg-slate-200 text-slate-600 text-xs font-semibold cursor-not-allowed"
                  >
                    Free Launch Active — No Payment Required
                  </button>
                </div>
              ))}
          </div>
        </div>
      )}

      {tab === "settings" && <AccountSettingsPanel user={user} districts={districts} />}
    </DashboardShell>
  );
}
