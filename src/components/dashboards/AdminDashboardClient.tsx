"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, Check, X, ShieldCheck, Star, Trash2, Download, ExternalLink, KeyRound, UserPlus } from "lucide-react";
import { DashboardShell, type NavItem, type ShellNotification } from "./DashboardShell";
import { formatINR, formatDate, statusBadgeLabel } from "@/lib/format";
import { adminPatchRequest, downloadCsv, statusPillClass } from "./admin/adminUtils";
import { AdminOverviewTab } from "./admin/AdminOverviewTab";
import { AdminCategoriesTab, AdminDistrictsTab } from "./admin/AdminCatalogDistrictsTabs";
import { AdminContentBannersTab, AdminPackagesTab, AdminPaymentsTab, AdminSupportTab } from "./admin/AdminContentMonetizationTabs";

export function AdminDashboardClient({
  user,
  vehicles: initialVehicles,
  dealers: initialDealers,
  businesses: initialBusinesses,
  districts: initialDistricts,
  localities: initialLocalities = [],
  brands: initialBrands,
  models: initialModels,
  categories: initialCategories,
  businessCategories: initialBusinessCategories = [],
  packages: initialPackages,
  payments,
  subscriptions: initialSubscriptions = [],
  users: initialUsers,
  blogPosts: initialBlogPosts,
  banners: initialBanners = [],
  siteSettings: initialSettings = {},
  enquiries: initialEnquiries = [],
  reports: initialReports,
  tickets: initialTickets,
  analyticsRows = [],
}: {
  user: any;
  vehicles: any[];
  dealers: any[];
  businesses: any[];
  districts: any[];
  localities?: any[];
  brands: any[];
  models: any[];
  categories: any[];
  businessCategories?: any[];
  packages: any[];
  payments: any[];
  subscriptions?: any[];
  users: any[];
  blogPosts: any[];
  banners?: any[];
  siteSettings?: Record<string, string>;
  enquiries?: any[];
  reports: any[];
  tickets: any[];
  analyticsRows?: { event_type: string; count: number }[];
}) {
  const [tab, setTab] = useState("overview");
  const [vehicles, setVehicles] = useState(initialVehicles);
  const [dealers, setDealers] = useState(initialDealers);
  const [businesses, setBusinesses] = useState(initialBusinesses);
  const [districts, setDistricts] = useState(initialDistricts);
  const [localities, setLocalities] = useState(initialLocalities);
  const [brands, setBrands] = useState(initialBrands);
  const [models, setModels] = useState(initialModels);
  const [categories, setCategories] = useState(initialCategories);
  const [bizCategories, setBizCategories] = useState(initialBusinessCategories);
  const [packages, setPackages] = useState(initialPackages);
  const [subscriptions, setSubscriptions] = useState(initialSubscriptions);
  const [users, setUsers] = useState(initialUsers);
  const [blogPosts, setBlogPosts] = useState(initialBlogPosts);
  const [banners, setBanners] = useState(initialBanners);
  const [settings, setSettings] = useState<Record<string, string>>(initialSettings);
  const [enquiries, setEnquiries] = useState(initialEnquiries);
  const [reports, setReports] = useState(initialReports);
  const [tickets, setTickets] = useState(initialTickets);

  // Keep state synced when router.refresh() re-fetches server props
  useEffect(() => setVehicles(initialVehicles), [initialVehicles]);
  useEffect(() => setDealers(initialDealers), [initialDealers]);
  useEffect(() => setBusinesses(initialBusinesses), [initialBusinesses]);
  useEffect(() => setDistricts(initialDistricts), [initialDistricts]);
  useEffect(() => setLocalities(initialLocalities), [initialLocalities]);
  useEffect(() => setBrands(initialBrands), [initialBrands]);
  useEffect(() => setModels(initialModels), [initialModels]);
  useEffect(() => setCategories(initialCategories), [initialCategories]);
  useEffect(() => setBizCategories(initialBusinessCategories), [initialBusinessCategories]);
  useEffect(() => setPackages(initialPackages), [initialPackages]);
  useEffect(() => setSubscriptions(initialSubscriptions), [initialSubscriptions]);
  useEffect(() => setUsers(initialUsers), [initialUsers]);
  useEffect(() => setBlogPosts(initialBlogPosts), [initialBlogPosts]);
  useEffect(() => setBanners(initialBanners), [initialBanners]);
  useEffect(() => setSettings(initialSettings), [initialSettings]);
  useEffect(() => setEnquiries(initialEnquiries), [initialEnquiries]);
  useEffect(() => setReports(initialReports), [initialReports]);
  useEffect(() => setTickets(initialTickets), [initialTickets]);

  const [globalSearch, setGlobalSearch] = useState("");
  const [searchResults, setSearchResults] = useState<any | null>(null);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const router = useRouter();

  // Listings filter, bulk select, rejection modal & pagination
  const [vStatusFilter, setVStatusFilter] = useState("all");
  const [vDistrictFilter, setVDistrictFilter] = useState("all");
  const [vQuery, setVQuery] = useState("");
  const [vPage, setVPage] = useState(1);
  const [selectedVehicleIds, setSelectedVehicleIds] = useState<number[]>([]);
  const [rejectModal, setRejectModal] = useState<{ ids: number[]; label: string } | null>(null);
  const [rejectReason, setRejectReason] = useState("Please upload clearer vehicle photographs.");
  const PAGE_SIZE = 10;

  // Dealers & Businesses filters
  const [dealerQuery, setDealerQuery] = useState("");
  const [dealerStatusFilter, setDealerStatusFilter] = useState("all");
  const [bizQuery, setBizQuery] = useState("");
  const [bizStatusFilter, setBizStatusFilter] = useState("all");

  // Enquiries filters
  const [enqQuery, setEnqQuery] = useState("");
  const [enqStatusFilter, setEnqStatusFilter] = useState("all");

  // District editor state
  const [selectedDistrict, setSelectedDistrict] = useState<any | null>(initialDistricts[0] || null);
  const [dForm, setDForm] = useState<any>(initialDistricts[0] || {});

  // Users & Roles state
  const [userRoleFilter, setUserRoleFilter] = useState("all");
  const [userQuery, setUserQuery] = useState("");
  const [newUserName, setNewUserName] = useState("");
  const [newUserEmail, setNewUserEmail] = useState("");
  const [newUserMobile, setNewUserMobile] = useState("");
  const [newUserRole, setNewUserRole] = useState("customer");
  const [newUserPassword, setNewUserPassword] = useState("");
  const [resetPwdUser, setResetPwdUser] = useState<{ id: number; name: string } | null>(null);
  const [resetPwdValue, setResetPwdValue] = useState("");

  const pendingVehicles = vehicles.filter((v) => ["submitted", "under_review"].includes(v.status)).length;
  const pendingDealers = dealers.filter((d) => d.approval_status === "pending").length;
  const pendingBiz = businesses.filter((b) => b.approval_status === "pending").length;
  const openAlerts = reports.filter((r) => r.status === "open").length + tickets.filter((t) => t.status === "open").length;
  const newEnquiriesCount = enquiries.filter((e) => e.lead_status === "new").length;

  const shellNotifications: ShellNotification[] = [
    ...(pendingVehicles > 0 ? [{ id: "nv", label: `${pendingVehicles} Vehicle(s) Awaiting Moderation`, detail: "Review submitted listings", tab: "listings" }] : []),
    ...(pendingDealers > 0 ? [{ id: "nd", label: `${pendingDealers} Dealer(s) Pending Approval`, detail: "Verify showroom profiles", tab: "dealers" }] : []),
    ...(pendingBiz > 0 ? [{ id: "nb", label: `${pendingBiz} Business(es) Pending Approval`, detail: "Approve service directory entries", tab: "businesses" }] : []),
    ...(newEnquiriesCount > 0 ? [{ id: "ne", label: `${newEnquiriesCount} New Platform Enquiry(s)`, detail: "Follow up on buyer leads", tab: "enquiries" }] : []),
    ...(openAlerts > 0 ? [{ id: "na", label: `${openAlerts} Open Report / Support Ticket(s)`, detail: "Resolve flagged listings & tickets", tab: "support" }] : []),
  ];

  const navItems: NavItem[] = [
    { id: "overview", label: "Overview" },
    { id: "listings", label: "Vehicle Listings", badge: pendingVehicles },
    { id: "dealers", label: "Dealers", badge: pendingDealers },
    { id: "businesses", label: "Businesses", badge: pendingBiz },
    { id: "enquiries", label: "Enquiries", badge: newEnquiriesCount },
    { id: "categories", label: "Categories & Catalog" },
    { id: "districts", label: "Districts & Landmarks" },
    { id: "banners", label: "Content & Banners" },
    { id: "users", label: "Users & Roles" },
    { id: "packages", label: "Plans & Subscriptions" },
    { id: "payments", label: "Payments (Future)" },
    { id: "settings", label: "Website Settings" },
    { id: "support", label: "Reports & Support", badge: openAlerts },
  ];

  async function runPatch(payload: Record<string, any>, successMsg?: string) {
    setFeedback(null);
    const res = await adminPatchRequest(payload);
    if (!res.ok) {
      setFeedback({ type: "err", text: res.error || "Action failed." });
      return null;
    }
    if (successMsg) setFeedback({ type: "ok", text: successMsg });
    router.refresh();
    return res.data || { ok: true };
  }

  async function runGlobalSearch(q: string) {
    setGlobalSearch(q);
    if (q.trim().length < 2) {
      setSearchResults(null);
      return;
    }
    const res = await fetch(`/api/admin/?q=${encodeURIComponent(q)}`);
    if (res.ok) setSearchResults(await res.json());
  }

  async function moderateVehicle(id: number, status: string, rejectionReason?: string) {
    if (status === "rejected" && !rejectionReason) {
      const target = vehicles.find((v) => v.id === id);
      setRejectReason("Please upload clearer vehicle photographs.");
      setRejectModal({ ids: [id], label: target?.title || `Vehicle #${id}` });
      return;
    }
    if (await runPatch({ entity: "vehicle", id, status, rejectionReason }, `Vehicle #${id} updated to ${status}.`)) {
      setVehicles((prev) => prev.map((v) => (v.id === id ? { ...v, status, rejection_reason: rejectionReason || null } : v)));
    }
  }

  async function runBulkVehicles(action: string, rejectionReason?: string) {
    if (selectedVehicleIds.length === 0) return;
    if (action === "rejected" && !rejectionReason) {
      setRejectReason("Please upload clearer vehicle photographs.");
      setRejectModal({ ids: selectedVehicleIds, label: `${selectedVehicleIds.length} selected vehicles` });
      return;
    }
    if (action === "delete" && !window.confirm(`Permanently delete ${selectedVehicleIds.length} selected vehicle(s)?`)) return;
    if (await runPatch({ entity: "vehicle_bulk", ids: selectedVehicleIds, action, rejectionReason }, `Updated ${selectedVehicleIds.length} vehicle(s).`)) {
      if (action === "delete") {
        setVehicles((prev) => prev.filter((v) => !selectedVehicleIds.includes(v.id)));
      } else if (action === "feature" || action === "unfeature") {
        setVehicles((prev) => prev.map((v) => (selectedVehicleIds.includes(v.id) ? { ...v, is_featured: action === "feature" ? 1 : 0 } : v)));
      } else {
        setVehicles((prev) => prev.map((v) => (selectedVehicleIds.includes(v.id) ? { ...v, status: action, rejection_reason: rejectionReason || null } : v)));
      }
      setSelectedVehicleIds([]);
    }
  }

  async function deleteVehicle(id: number) {
    if (!window.confirm("Permanently delete this vehicle listing?")) return;
    if (await runPatch({ entity: "vehicle_delete", id }, `Deleted vehicle #${id}.`)) {
      setVehicles((prev) => prev.filter((v) => v.id !== id));
      setSelectedVehicleIds((prev) => prev.filter((x) => x !== id));
    }
  }

  async function toggleVehicleFlag(id: number, field: "isFeatured" | "isVerifiedListing", currentVal: number) {
    const next = !currentVal;
    if (await runPatch({ entity: "vehicle", id, [field]: next })) {
      setVehicles((prev) =>
        prev.map((v) => (v.id === id ? { ...v, [field === "isFeatured" ? "is_featured" : "is_verified_listing"]: next ? 1 : 0 } : v))
      );
    }
  }

  async function updateDealer(id: number, patch: any) {
    if (await runPatch({ entity: "dealer", id, ...patch }, "Dealer updated.")) {
      setDealers((prev) =>
        prev.map((d) =>
          d.id === id
            ? {
                ...d,
                approval_status: patch.approvalStatus ?? d.approval_status,
                is_verified: patch.isVerified !== undefined ? (patch.isVerified ? 1 : 0) : d.is_verified,
                is_featured: patch.isFeatured !== undefined ? (patch.isFeatured ? 1 : 0) : d.is_featured,
                listing_limit: patch.listingLimit !== undefined ? Number(patch.listingLimit) : d.listing_limit,
              }
            : d
        )
      );
    }
  }

  async function updateBusiness(id: number, patch: any) {
    if (await runPatch({ entity: "business", id, ...patch }, "Business updated.")) {
      setBusinesses((prev) =>
        prev.map((b) =>
          b.id === id
            ? {
                ...b,
                approval_status: patch.approvalStatus ?? b.approval_status,
                is_verified: patch.isVerified !== undefined ? (patch.isVerified ? 1 : 0) : b.is_verified,
                is_featured: patch.isFeatured !== undefined ? (patch.isFeatured ? 1 : 0) : b.is_featured,
                claim_status: patch.claimStatus ?? b.claim_status,
              }
            : b
        )
      );
    }
  }

  async function uploadDistrictImage(file: File) {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("folder", "districts");
    const res = await fetch("/api/upload/", { method: "POST", body: fd });
    const data = await res.json();
    if (res.ok && data.filePath) {
      setDForm({ ...dForm, file_path: data.filePath });
      setFeedback({ type: "ok", text: "District image uploaded. Click Save District & Landmark Data to publish." });
    } else {
      setFeedback({ type: "err", text: data?.error || "Image upload failed." });
    }
  }

  async function saveDistrict(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedDistrict) return;
    const res = await runPatch(
      {
        entity: "district",
        id: selectedDistrict.id,
        name: dForm.name,
        tamilName: dForm.tamil_name,
        region: dForm.region,
        description: dForm.description,
        landmarkName: dForm.landmark_name,
        caption: dForm.caption,
        altText: dForm.alt_text,
        filePath: dForm.file_path,
        sourceUrl: dForm.source_url,
        licenseInfo: dForm.license_info,
        photographerCredit: dForm.photographer_credit,
        imageActive: Boolean(dForm.image_active ?? 1),
      },
      `Saved ${dForm.name} district & landmark metadata.`
    );
    if (res) {
      setDistricts((prev) => prev.map((d) => (d.id === selectedDistrict.id ? { ...d, ...dForm } : d)));
      router.refresh();
    }
  }

  async function saveSettings(e: React.FormEvent) {
    e.preventDefault();
    if (await runPatch({ entity: "settings_save", settings }, "Website settings saved.")) {
      router.refresh();
    }
  }

  const filteredVehicles = useMemo(() => {
    const q = vQuery.trim().toLowerCase();
    return vehicles
      .filter((v) => (vStatusFilter === "all" ? true : v.status === vStatusFilter))
      .filter((v) => (vDistrictFilter === "all" ? true : String(v.district_id) === vDistrictFilter))
      .filter((v) => !q || v.title.toLowerCase().includes(q) || v.reference_code.toLowerCase().includes(q) || (v.district_name || "").toLowerCase().includes(q));
  }, [vehicles, vStatusFilter, vDistrictFilter, vQuery]);

  const vTotalPages = Math.max(1, Math.ceil(filteredVehicles.length / PAGE_SIZE));
  const safeVPage = Math.min(vPage, vTotalPages);
  const pagedVehicles = filteredVehicles.slice((safeVPage - 1) * PAGE_SIZE, safeVPage * PAGE_SIZE);

  const filteredDealers = dealers
    .filter((d) => (dealerStatusFilter === "all" ? true : d.approval_status === dealerStatusFilter))
    .filter((d) => {
      const q = dealerQuery.trim().toLowerCase();
      return !q || d.name.toLowerCase().includes(q) || (d.district_name || "").toLowerCase().includes(q) || (d.phone || "").includes(q);
    });

  const filteredBusinesses = businesses
    .filter((b) => (bizStatusFilter === "all" ? true : b.approval_status === bizStatusFilter))
    .filter((b) => {
      const q = bizQuery.trim().toLowerCase();
      return !q || b.name.toLowerCase().includes(q) || (b.category_name || "").toLowerCase().includes(q) || (b.district_name || "").toLowerCase().includes(q);
    });

  const filteredEnquiries = enquiries
    .filter((eq) => (enqStatusFilter === "all" ? true : eq.lead_status === enqStatusFilter))
    .filter((eq) => {
      const q = enqQuery.trim().toLowerCase();
      return !q || (eq.sender_name || "").toLowerCase().includes(q) || (eq.sender_phone || "").includes(q) || (eq.message || "").toLowerCase().includes(q);
    });

  const filteredUsers = users
    .filter((u) => (userRoleFilter === "all" ? true : u.role === userRoleFilter))
    .filter((u) => {
      const q = userQuery.trim().toLowerCase();
      return !q || u.name.toLowerCase().includes(q) || (u.email || "").toLowerCase().includes(q) || (u.mobile || "").includes(q);
    });

  return (
    <DashboardShell
      title="MotorMap Administration"
      roleLabel="Platform Admin"
      userName={user.name}
      navItems={navItems}
      activeTab={tab}
      onTabChange={setTab}
      notificationsCount={pendingVehicles + pendingDealers + pendingBiz + newEnquiriesCount + openAlerts}
      notifications={shellNotifications}
      logoutRedirect="/admin/login/"
      headerExtras={
        <div className="relative hidden md:block w-72">
          <Search className="w-3.5 h-3.5 text-[#667085] absolute left-3 top-2.5" />
          <input
            type="text"
            value={globalSearch}
            onChange={(e) => runGlobalSearch(e.target.value)}
            placeholder="Global search (listings, dealers, TN)..."
            className="w-full pl-8 pr-3 py-1.5 text-xs bg-[#F5F7FA] border border-[#E4E7EC] rounded-md focus:outline-none focus:border-[#00A3FF]"
          />
          {searchResults && globalSearch.length >= 2 && (
            <div className="absolute left-0 right-0 mt-1 bg-white border border-[#E4E7EC] rounded-md shadow-lg p-3 z-50 text-xs space-y-2 max-h-80 overflow-y-auto">
              <div className="flex justify-between items-center">
                <span className="font-bold text-[#0B2D6B]">Quick Matches</span>
                <button type="button" onClick={() => setSearchResults(null)} className="text-[#667085] cursor-pointer">Close</button>
              </div>
              {searchResults.vehicles?.map((v: any) => (
                <button key={`sv-${v.id}`} type="button" onClick={() => { setTab("listings"); setVQuery(v.reference_code); setVPage(1); setSearchResults(null); }} className="block w-full text-left py-1 hover:text-[#FF6B00] cursor-pointer">
                  [Vehicle] {v.title} ({v.status})
                </button>
              ))}
              {searchResults.dealers?.map((d: any) => (
                <button key={`sd-${d.id}`} type="button" onClick={() => { setTab("dealers"); setDealerQuery(d.name); setSearchResults(null); }} className="block w-full text-left py-1 hover:text-[#FF6B00] cursor-pointer">
                  [Dealer] {d.name}
                </button>
              ))}
              {searchResults.businesses?.map((b: any) => (
                <button key={`sb-${b.id}`} type="button" onClick={() => { setTab("businesses"); setBizQuery(b.name); setSearchResults(null); }} className="block w-full text-left py-1 hover:text-[#FF6B00] cursor-pointer">
                  [Business] {b.name}
                </button>
              ))}
              {searchResults.districts?.map((d: any) => (
                <button
                  key={`sdt-${d.id}`}
                  type="button"
                  onClick={() => {
                    const match = districts.find((x) => x.id === d.id);
                    if (match) {
                      setSelectedDistrict(match);
                      setDForm(match);
                    }
                    setTab("districts");
                    setSearchResults(null);
                  }}
                  className="block w-full text-left py-1 hover:text-[#FF6B00] cursor-pointer"
                >
                  [District] {d.name} ({d.tamil_name})
                </button>
              ))}
              {!searchResults.vehicles?.length && !searchResults.dealers?.length && !searchResults.businesses?.length && !searchResults.districts?.length && (
                <p className="text-[#667085] py-1">No matching records found.</p>
              )}
            </div>
          )}
        </div>
      }
    >
      {feedback && (
        <div
          className={`mb-4 p-3 rounded-md border text-xs font-medium flex items-center justify-between gap-2 ${
            feedback.type === "err" ? "bg-red-50 border-red-200 text-red-800" : "bg-blue-50 border-blue-200 text-[#0B2D6B]"
          }`}
        >
          <span>{feedback.text}</span>
          <button type="button" onClick={() => setFeedback(null)} className="text-[11px] underline cursor-pointer">Dismiss</button>
        </div>
      )}

      {tab === "overview" && (
        <AdminOverviewTab
          settings={settings}
          users={users}
          businesses={businesses}
          dealers={dealers}
          vehicles={vehicles}
          districts={districts}
          categories={categories}
          enquiries={enquiries}
          reports={reports}
          tickets={tickets}
          analyticsRows={analyticsRows}
          onSelectTab={setTab}
          onQuickApproveVehicle={(id, status) => moderateVehicle(id, status)}
          onQuickApproveDealer={(id, status) => updateDealer(id, { approvalStatus: status })}
          onQuickApproveBusiness={(id, status) => updateBusiness(id, { approvalStatus: status, claimStatus: status === "approved" ? "claimed" : undefined })}
        />
      )}

      {/* VEHICLE LISTINGS MODERATION */}
      {tab === "listings" && (
        <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-[#0B2D6B] font-heading">Vehicle Listings Moderation</h2>
              <p className="text-xs text-[#667085]">{filteredVehicles.length} matching listing(s)</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <input
                type="text"
                value={vQuery}
                onChange={(e) => { setVQuery(e.target.value); setVPage(1); }}
                placeholder="Filter by title, ref, district..."
                className="px-3 py-1.5 text-xs border rounded-md"
              />
              <select
                value={vDistrictFilter}
                onChange={(e) => { setVDistrictFilter(e.target.value); setVPage(1); }}
                className="px-3 py-1.5 text-xs border rounded-md bg-white"
              >
                <option value="all">All Districts</option>
                {districts.map((d) => <option key={d.id} value={String(d.id)}>{d.name}</option>)}
              </select>
              <select
                value={vStatusFilter}
                onChange={(e) => { setVStatusFilter(e.target.value); setVPage(1); }}
                className="px-3 py-1.5 text-xs border rounded-md bg-white font-semibold"
              >
                <option value="all">All Statuses</option>
                {["submitted", "under_review", "active", "rejected", "payment_pending", "draft", "paused", "expired", "sold"].map((s) => (
                  <option key={s} value={s}>{statusBadgeLabel(s)}</option>
                ))}
              </select>
              <button
                type="button"
                onClick={() =>
                  downloadCsv(
                    "motormap-vehicles.csv",
                    ["Ref", "Title", "District", "Price INR", "Status", "Featured", "Verified", "Contact Name", "Contact Phone"],
                    filteredVehicles.map((v) => [v.reference_code, v.title, v.district_name, v.price_inr, v.status, v.is_featured, v.is_verified_listing, v.contact_name, v.contact_phone])
                  )
                }
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded border text-xs font-semibold text-[#0B2D6B] hover:bg-[#F5F7FA] cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" /> CSV
              </button>
            </div>
          </div>

          {selectedVehicleIds.length > 0 && (
            <div className="p-3 rounded-md bg-[#F5F7FA] border border-[#E4E7EC] flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-bold text-[#0B2D6B]">{selectedVehicleIds.length} listing(s) selected</span>
              <div className="flex flex-wrap gap-1.5">
                <button type="button" onClick={() => runBulkVehicles("active")} className="px-2.5 py-1 rounded bg-emerald-600 text-white font-semibold cursor-pointer">Bulk Approve</button>
                <button type="button" onClick={() => runBulkVehicles("paused")} className="px-2.5 py-1 rounded border bg-white font-semibold cursor-pointer">Bulk Pause</button>
                <button type="button" onClick={() => runBulkVehicles("feature")} className="px-2.5 py-1 rounded bg-[#FF6B00] text-white font-semibold cursor-pointer">Bulk Feature</button>
                <button type="button" onClick={() => runBulkVehicles("rejected")} className="px-2.5 py-1 rounded bg-amber-600 text-white font-semibold cursor-pointer">Bulk Reject</button>
                <button type="button" onClick={() => runBulkVehicles("delete")} className="px-2.5 py-1 rounded bg-red-600 text-white font-semibold cursor-pointer">Bulk Delete</button>
              </div>
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#F5F7FA] text-[#667085] uppercase">
                <tr>
                  <th className="p-3 w-8">
                    <input
                      type="checkbox"
                      checked={pagedVehicles.length > 0 && pagedVehicles.every((v) => selectedVehicleIds.includes(v.id))}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedVehicleIds((prev) => Array.from(new Set([...prev, ...pagedVehicles.map((v) => v.id)])));
                        } else {
                          const pageIds = new Set(pagedVehicles.map((v) => v.id));
                          setSelectedVehicleIds((prev) => prev.filter((id) => !pageIds.has(id)));
                        }
                      }}
                    />
                  </th>
                  <th className="p-3">Ref / Vehicle</th>
                  <th className="p-3">District / Seller</th>
                  <th className="p-3">Price</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Flags</th>
                  <th className="p-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E7EC]">
                {pagedVehicles.map((v) => (
                  <tr key={v.id}>
                    <td className="p-3">
                      <input
                        type="checkbox"
                        checked={selectedVehicleIds.includes(v.id)}
                        onChange={(e) =>
                          setSelectedVehicleIds((prev) => (e.target.checked ? [...prev, v.id] : prev.filter((id) => id !== v.id)))
                        }
                      />
                    </td>
                    <td className="p-3">
                      <p className="font-mono text-[11px] text-[#667085]">{v.reference_code}</p>
                      <Link href={`/vehicle/${v.slug}/`} target="_blank" className="font-bold text-[#0B2D6B] hover:underline inline-flex items-center gap-1">
                        {v.title} <ExternalLink className="w-3 h-3 text-[#667085]" />
                      </Link>
                    </td>
                    <td className="p-3">
                      <p className="font-medium">{v.district_name}</p>
                      <p className="text-[11px] text-[#667085]">{v.contact_name} · {v.views_count || 0} views</p>
                    </td>
                    <td className="p-3 font-bold tabular-nums">{formatINR(v.price_inr)}</td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded border font-semibold ${statusPillClass(v.status)}`}>{statusBadgeLabel(v.status)}</span>
                    </td>
                    <td className="p-3 space-x-1 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => toggleVehicleFlag(v.id, "isFeatured", v.is_featured)}
                        className={`px-2 py-0.5 rounded text-[11px] font-semibold cursor-pointer ${v.is_featured ? "bg-[#FF6B00] text-white" : "border text-[#667085]"}`}
                      >
                        Featured
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleVehicleFlag(v.id, "isVerifiedListing", v.is_verified_listing)}
                        className={`px-2 py-0.5 rounded text-[11px] font-semibold cursor-pointer ${v.is_verified_listing ? "bg-emerald-600 text-white" : "border text-[#667085]"}`}
                      >
                        Verified
                      </button>
                    </td>
                    <td className="p-3 flex flex-wrap gap-1">
                      <button
                        type="button"
                        disabled={v.status === "active"}
                        onClick={() => moderateVehicle(v.id, "active")}
                        className={`inline-flex items-center gap-0.5 px-2 py-1 rounded font-semibold ${
                          v.status === "active"
                            ? "bg-emerald-100 text-emerald-800 border border-emerald-200 cursor-default"
                            : "bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
                        }`}
                      >
                        <Check className="w-3 h-3" /> {v.status === "active" ? "Approved" : "Approve"}
                      </button>
                      <button
                        type="button"
                        disabled={v.status === "rejected"}
                        onClick={() => moderateVehicle(v.id, "rejected")}
                        className={`inline-flex items-center gap-0.5 px-2 py-1 rounded font-semibold ${
                          v.status === "rejected"
                            ? "bg-amber-100 text-amber-800 border border-amber-200 cursor-default"
                            : "bg-amber-600 hover:bg-amber-700 text-white cursor-pointer"
                        }`}
                      >
                        <X className="w-3 h-3" /> {v.status === "rejected" ? "Rejected" : "Reject"}
                      </button>
                      <button type="button" onClick={() => deleteVehicle(v.id)} className="inline-flex items-center gap-0.5 px-2 py-1 rounded bg-red-600 hover:bg-red-700 text-white font-semibold cursor-pointer">
                        <Trash2 className="w-3 h-3" /> Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {vTotalPages > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-[#667085]">Page {safeVPage} of {vTotalPages}</span>
              <div className="flex gap-1.5">
                {Array.from({ length: vTotalPages }, (_, i) => i + 1).map((p) => (
                  <button key={p} type="button" onClick={() => setVPage(p)} className={`px-3 py-1 rounded font-semibold border cursor-pointer ${p === safeVPage ? "bg-[#0B2D6B] text-white" : "bg-white"}`}>
                    {p}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* DEALERS MANAGEMENT */}
      {tab === "dealers" && (
        <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-[#0B2D6B] font-heading">Dealers Approval &amp; Verification ({filteredDealers.length})</h2>
            <div className="flex flex-wrap gap-2">
              <input type="text" value={dealerQuery} onChange={(e) => setDealerQuery(e.target.value)} placeholder="Search dealer, district, phone..." className="px-3 py-1.5 text-xs border rounded-md" />
              <select value={dealerStatusFilter} onChange={(e) => setDealerStatusFilter(e.target.value)} className="px-3 py-1.5 text-xs border rounded-md bg-white">
                <option value="all">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#F5F7FA] text-[#667085] uppercase">
                <tr>
                  <th className="p-3">Showroom</th>
                  <th className="p-3">District</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Listing Limit</th>
                  <th className="p-3">Badges</th>
                  <th className="p-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filteredDealers.map((d) => (
                  <tr key={d.id}>
                    <td className="p-3">
                      <Link href={`/dealer/${d.slug}/`} target="_blank" className="font-bold text-[#0B2D6B] hover:underline inline-flex items-center gap-1">
                        {d.name} <ExternalLink className="w-3 h-3 text-[#667085]" />
                      </Link>
                      <p className="text-[11px] text-[#667085]">{d.dealer_type} · {d.phone}</p>
                    </td>
                    <td className="p-3">{d.district_name}</td>
                    <td className="p-3"><span className={`px-2 py-0.5 rounded border font-semibold uppercase ${statusPillClass(d.approval_status)}`}>{d.approval_status}</span></td>
                    <td className="p-3">
                      <input
                        type="number"
                        min={1}
                        max={500}
                        defaultValue={d.listing_limit ?? 20}
                        onBlur={(e) => {
                          const val = Number(e.target.value);
                          if (val > 0 && val !== d.listing_limit) updateDealer(d.id, { listingLimit: val });
                        }}
                        className="w-16 px-2 py-1 border rounded text-xs tabular-nums"
                      />
                    </td>
                    <td className="p-3 space-x-1 whitespace-nowrap">
                      <button type="button" onClick={() => updateDealer(d.id, { isVerified: !d.is_verified })} className={`inline-flex items-center gap-1 px-2 py-0.5 rounded font-semibold cursor-pointer ${d.is_verified ? "bg-emerald-600 text-white" : "border text-[#667085]"}`}>
                        <ShieldCheck className="w-3 h-3" /> Verified
                      </button>
                      <button type="button" onClick={() => updateDealer(d.id, { isFeatured: !d.is_featured })} className={`inline-flex items-center gap-1 px-2 py-0.5 rounded font-semibold cursor-pointer ${d.is_featured ? "bg-[#FF6B00] text-white" : "border text-[#667085]"}`}>
                        <Star className="w-3 h-3" /> Featured
                      </button>
                    </td>
                    <td className="p-3 space-x-1 whitespace-nowrap">
                      <button
                        type="button"
                        disabled={d.approval_status === "approved"}
                        onClick={() => updateDealer(d.id, { approvalStatus: "approved" })}
                        className={`px-2.5 py-1 rounded font-semibold ${
                          d.approval_status === "approved"
                            ? "bg-emerald-100 text-emerald-800 border border-emerald-200 cursor-default"
                            : "bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
                        }`}
                      >
                        {d.approval_status === "approved" ? "Approved" : "Approve"}
                      </button>
                      <button
                        type="button"
                        disabled={d.approval_status === "rejected"}
                        onClick={() => updateDealer(d.id, { approvalStatus: "rejected" })}
                        className={`px-2.5 py-1 rounded font-semibold ${
                          d.approval_status === "rejected"
                            ? "bg-amber-100 text-amber-800 border border-amber-200 cursor-default"
                            : "bg-amber-600 hover:bg-amber-700 text-white cursor-pointer"
                        }`}
                      >
                        {d.approval_status === "rejected" ? "Rejected" : "Reject"}
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          if (!window.confirm("Delete this dealer showroom profile?")) return;
                          if (await runPatch({ entity: "dealer_delete", id: d.id }, `Deleted dealer #${d.id}.`)) {
                            setDealers((prev) => prev.filter((x) => x.id !== d.id));
                          }
                        }}
                        className="px-2.5 py-1 rounded bg-red-600 text-white font-semibold cursor-pointer"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* BUSINESS DIRECTORY MANAGEMENT */}
      {tab === "businesses" && (
        <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-[#0B2D6B] font-heading">Automotive Business Approvals ({filteredBusinesses.length})</h2>
            <div className="flex flex-wrap gap-2">
              <input type="text" value={bizQuery} onChange={(e) => setBizQuery(e.target.value)} placeholder="Search business, category, district..." className="px-3 py-1.5 text-xs border rounded-md" />
              <select value={bizStatusFilter} onChange={(e) => setBizStatusFilter(e.target.value)} className="px-3 py-1.5 text-xs border rounded-md bg-white">
                <option value="all">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#F5F7FA] text-[#667085] uppercase">
                <tr>
                  <th className="p-3">Business</th>
                  <th className="p-3">Category / District</th>
                  <th className="p-3">Status / Claim</th>
                  <th className="p-3">Badges</th>
                  <th className="p-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filteredBusinesses.map((b) => (
                  <tr key={b.id}>
                    <td className="p-3">
                      <Link href={`/business/${b.slug}/`} target="_blank" className="font-bold text-[#0B2D6B] hover:underline inline-flex items-center gap-1">
                        {b.name} <ExternalLink className="w-3 h-3 text-[#667085]" />
                      </Link>
                    </td>
                    <td className="p-3">{b.category_name} · {b.district_name}</td>
                    <td className="p-3 space-y-1">
                      <div><span className={`px-2 py-0.5 rounded border font-semibold uppercase ${statusPillClass(b.approval_status)}`}>{b.approval_status}</span></div>
                      <select value={b.claim_status || "claimed"} onChange={(e) => updateBusiness(b.id, { claimStatus: e.target.value })} className="px-1.5 py-0.5 border rounded bg-white text-[11px]">
                        <option value="unclaimed">unclaimed</option>
                        <option value="pending_claim">pending_claim</option>
                        <option value="claimed">claimed</option>
                      </select>
                    </td>
                    <td className="p-3 space-x-1 whitespace-nowrap">
                      <button type="button" onClick={() => updateBusiness(b.id, { isVerified: !b.is_verified })} className={`px-2 py-0.5 rounded font-semibold cursor-pointer ${b.is_verified ? "bg-emerald-600 text-white" : "border"}`}>Verified</button>
                      <button type="button" onClick={() => updateBusiness(b.id, { isFeatured: !b.is_featured })} className={`px-2 py-0.5 rounded font-semibold cursor-pointer ${b.is_featured ? "bg-[#FF6B00] text-white" : "border"}`}>Featured</button>
                    </td>
                    <td className="p-3 space-x-1 whitespace-nowrap">
                      <button
                        type="button"
                        disabled={b.approval_status === "approved"}
                        onClick={() => updateBusiness(b.id, { approvalStatus: "approved", claimStatus: "claimed" })}
                        className={`px-2.5 py-1 rounded font-semibold ${
                          b.approval_status === "approved"
                            ? "bg-emerald-100 text-emerald-800 border border-emerald-200 cursor-default"
                            : "bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
                        }`}
                      >
                        {b.approval_status === "approved" ? "Approved" : "Approve"}
                      </button>
                      <button
                        type="button"
                        disabled={b.approval_status === "rejected"}
                        onClick={() => updateBusiness(b.id, { approvalStatus: "rejected" })}
                        className={`px-2.5 py-1 rounded font-semibold ${
                          b.approval_status === "rejected"
                            ? "bg-amber-100 text-amber-800 border border-amber-200 cursor-default"
                            : "bg-amber-600 hover:bg-amber-700 text-white cursor-pointer"
                        }`}
                      >
                        {b.approval_status === "rejected" ? "Rejected" : "Reject"}
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          if (!window.confirm("Delete this business profile?")) return;
                          if (await runPatch({ entity: "business_delete", id: b.id }, `Deleted business #${b.id}.`)) {
                            setBusinesses((prev) => prev.filter((x) => x.id !== b.id));
                          }
                        }}
                        className="px-2.5 py-1 rounded bg-red-600 text-white font-semibold cursor-pointer"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ENQUIRIES */}
      {tab === "enquiries" && (
        <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-[#0B2D6B] font-heading">Platform Enquiries ({filteredEnquiries.length})</h2>
            <div className="flex flex-wrap gap-2">
              <input type="text" value={enqQuery} onChange={(e) => setEnqQuery(e.target.value)} placeholder="Search sender, phone, message..." className="px-3 py-1.5 text-xs border rounded-md" />
              <select value={enqStatusFilter} onChange={(e) => setEnqStatusFilter(e.target.value)} className="px-3 py-1.5 text-xs border rounded-md bg-white">
                <option value="all">All Statuses</option>
                <option value="new">New</option>
                <option value="contacted">Contacted</option>
                <option value="in_progress">In Progress</option>
                <option value="closed">Closed</option>
              </select>
              <button
                type="button"
                onClick={() =>
                  downloadCsv(
                    "motormap-enquiries.csv",
                    ["Sender", "Phone", "Email", "Target", "Message", "Status", "Date"],
                    filteredEnquiries.map((eq) => [eq.sender_name, eq.sender_phone, eq.sender_email, eq.vehicle_title || eq.dealer_name || eq.business_name, eq.message, eq.lead_status, eq.created_at])
                  )
                }
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded border text-xs font-semibold text-[#0B2D6B] hover:bg-[#F5F7FA] cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" /> CSV
              </button>
            </div>
          </div>

          {filteredEnquiries.length === 0 ? (
            <p className="text-xs text-[#667085]">No matching buyer or service enquiries recorded.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-[#F5F7FA] text-[#667085] uppercase">
                  <tr>
                    <th className="p-3">Sender</th>
                    <th className="p-3">Target</th>
                    <th className="p-3">Message</th>
                    <th className="p-3">Lead Status</th>
                    <th className="p-3">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {filteredEnquiries.map((eq) => (
                    <tr key={eq.id}>
                      <td className="p-3">
                        <p className="font-bold text-[#0B2D6B]">{eq.sender_name}</p>
                        <p className="text-[#667085]">{eq.sender_phone}</p>
                      </td>
                      <td className="p-3">{eq.vehicle_title || eq.dealer_name || eq.business_name || `${eq.target_type} #${eq.target_id}`}</td>
                      <td className="p-3 max-w-xs">{eq.message}</td>
                      <td className="p-3">
                        <select
                          value={eq.lead_status}
                          onChange={async (e) => {
                            const nextStatus = e.target.value;
                            if (await runPatch({ entity: "enquiry", id: eq.id, leadStatus: nextStatus }, `Enquiry #${eq.id} updated to ${nextStatus}.`)) {
                              setEnquiries((prev) => prev.map((x) => (x.id === eq.id ? { ...x, lead_status: nextStatus } : x)));
                            }
                          }}
                          className="px-2 py-1 border rounded bg-white font-semibold"
                        >
                          <option value="new">new</option>
                          <option value="contacted">contacted</option>
                          <option value="in_progress">in_progress</option>
                          <option value="closed">closed</option>
                        </select>
                      </td>
                      <td className="p-3 whitespace-nowrap">{formatDate(eq.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {tab === "categories" && (
        <AdminCategoriesTab
          categories={categories}
          bizCategories={bizCategories}
          brands={brands}
          models={models}
          onAddCategory={async (payload) => {
            const res = await runPatch({ entity: "category_add", ...payload }, "Category added.");
            if (res?.category) {
              if (payload.kind === "business") setBizCategories((prev) => [...prev, res.category]);
              else setCategories((prev) => [...prev, res.category]);
              router.refresh();
              return true;
            }
            return Boolean(res);
          }}
          onToggleCategory={async (kind, id, currentActive) => {
            const next = !currentActive;
            if (await runPatch({ entity: "category_toggle", kind, id, isActive: next }, "Category visibility updated.")) {
              if (kind === "vehicle") setCategories((prev) => prev.map((c) => (c.id === id ? { ...c, is_active: next ? 1 : 0 } : c)));
              else setBizCategories((prev) => prev.map((c) => (c.id === id ? { ...c, is_active: next ? 1 : 0 } : c)));
            }
          }}
          onDeleteCategory={async (kind, id) => {
            if (!window.confirm("Delete this category?")) return;
            if (await runPatch({ entity: "category_delete", kind, id }, "Category deleted.")) {
              if (kind === "vehicle") setCategories((prev) => prev.filter((c) => c.id !== id));
              else setBizCategories((prev) => prev.filter((c) => c.id !== id));
            }
          }}
          onAddBrand={async (name, segment) => {
            const res = await runPatch({ entity: "brand_add", name, segment, isPopular: true }, "Brand added.");
            if (res?.brand) {
              setBrands((prev) => (prev.some((b) => b.id === res.brand.id) ? prev : [...prev, res.brand]));
              router.refresh();
              return true;
            }
            return Boolean(res);
          }}
          onToggleBrandPopular={async (id, currentPopular) => {
            if (await runPatch({ entity: "brand_toggle", id, isPopular: !currentPopular, isActive: true })) {
              setBrands((prev) => prev.map((b) => (b.id === id ? { ...b, isPopular: currentPopular ? 0 : 1 } : b)));
            }
          }}
          onDeleteBrand={async (id) => {
            if (!window.confirm("Delete this brand?")) return;
            if (await runPatch({ entity: "brand_delete", id }, "Brand deleted.")) {
              setBrands((prev) => prev.filter((b) => b.id !== id));
            }
          }}
          onAddModel={async (brandId, categorySlug, name) => {
            const res = await runPatch({ entity: "model_add", brandId, categorySlug, name }, "Model added.");
            if (res?.model) {
              setModels((prev) => (prev.some((m) => m.id === res.model.id) ? prev : [...prev, res.model]));
              router.refresh();
              return true;
            }
            return Boolean(res);
          }}
          onToggleModel={async (id, currentActive) => {
            const next = !currentActive;
            if (await runPatch({ entity: "model_toggle", id, isActive: next })) {
              setModels((prev) => prev.map((m) => (m.id === id ? { ...m, is_active: next ? 1 : 0 } : m)));
            }
          }}
          onDeleteModel={async (id) => {
            if (await runPatch({ entity: "model_delete", id }, "Model deleted.")) {
              setModels((prev) => prev.filter((m) => m.id !== id));
            }
          }}
        />
      )}

      {tab === "districts" && (
        <AdminDistrictsTab
          districts={districts}
          localities={localities}
          selectedDistrict={selectedDistrict}
          dForm={dForm}
          setSelectedDistrict={setSelectedDistrict}
          setDForm={setDForm}
          onSaveDistrict={saveDistrict}
          onUploadDistrictImage={uploadDistrictImage}
          onAddLocality={async (name, localityType) => {
            if (!selectedDistrict || !name.trim()) return false;
            const res = await runPatch(
              { entity: "locality_add", districtId: selectedDistrict.id, name, localityType },
              `Added locality to ${selectedDistrict.name}.`
            );
            if (res?.locality) {
              setLocalities((prev) => (prev.some((l) => l.id === res.locality.id) ? prev : [...prev, res.locality]));
              router.refresh();
              return true;
            }
            return Boolean(res);
          }}
          onToggleLocality={async (id, currentActive) => {
            const next = !currentActive;
            if (await runPatch({ entity: "locality_toggle", id, isActive: next })) {
              setLocalities((prev) => prev.map((l) => (l.id === id ? { ...l, is_active: next ? 1 : 0 } : l)));
            }
          }}
          onDeleteLocality={async (id) => {
            if (await runPatch({ entity: "locality_delete", id }, "Locality removed.")) {
              setLocalities((prev) => prev.filter((l) => l.id !== id));
            }
          }}
        />
      )}

      {tab === "banners" && (
        <AdminContentBannersTab
          banners={banners}
          blogPosts={blogPosts}
          onSaveBanner={async (payload) => {
            const res = await runPatch({ entity: "banner_save", ...payload, isActive: true }, "Banner saved and published.");
            if (res?.banner) {
              setBanners((prev) =>
                payload.id ? prev.map((b) => (b.id === payload.id ? res.banner : b)) : [res.banner, ...prev]
              );
              router.refresh();
              return true;
            }
            return Boolean(res);
          }}
          onToggleBanner={async (id, currentActive) => {
            const next = !currentActive;
            if (await runPatch({ entity: "banner_toggle", id, isActive: next })) {
              setBanners((prev) => prev.map((b) => (b.id === id ? { ...b, is_active: next ? 1 : 0 } : b)));
            }
          }}
          onDeleteBanner={async (id) => {
            if (await runPatch({ entity: "banner_delete", id }, "Banner deleted.")) {
              setBanners((prev) => prev.filter((b) => b.id !== id));
            }
          }}
          onSaveBlogPost={async (payload) => {
            const res = await runPatch({ entity: "blog_save", ...payload, isPublished: true }, "Blog post saved and published.");
            if (res?.post) {
              setBlogPosts((prev) =>
                payload.id ? prev.map((p) => (p.id === payload.id ? res.post : p)) : [res.post, ...prev]
              );
              router.refresh();
              return true;
            }
            return Boolean(res);
          }}
          onToggleBlogPost={async (id, currentPublished) => {
            const next = !currentPublished;
            if (await runPatch({ entity: "blog_toggle", id, isPublished: next })) {
              setBlogPosts((prev) => prev.map((p) => (p.id === id ? { ...p, is_published: next ? 1 : 0 } : p)));
            }
          }}
          onDeleteBlogPost={async (id) => {
            if (!window.confirm("Delete this blog article?")) return;
            if (await runPatch({ entity: "blog_delete", id }, "Article deleted.")) {
              setBlogPosts((prev) => prev.filter((p) => p.id !== id));
            }
          }}
        />
      )}

      {/* USERS & ROLES */}
      {tab === "users" && (
        <div className="space-y-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const res = await runPatch(
                { entity: "user_create", name: newUserName, email: newUserEmail, mobile: newUserMobile, role: newUserRole, password: newUserPassword },
                `Created account for ${newUserEmail}.`
              );
              if (res?.user) {
                setUsers((prev) => [res.user, ...prev]);
                setNewUserName("");
                setNewUserEmail("");
                setNewUserMobile("");
                setNewUserPassword("");
              }
            }}
            className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-3"
          >
            <h2 className="text-sm font-bold text-[#0B2D6B] inline-flex items-center gap-1.5">
              <UserPlus className="w-4 h-4 text-[#FF6B00]" /> Create User or Super Admin Account
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5 text-xs">
              <input type="text" required value={newUserName} onChange={(e) => setNewUserName(e.target.value)} placeholder="Full name" className="px-3 py-2 border rounded-md" />
              <input type="email" required value={newUserEmail} onChange={(e) => setNewUserEmail(e.target.value)} placeholder="Email address" className="px-3 py-2 border rounded-md" />
              <input type="text" value={newUserMobile} onChange={(e) => setNewUserMobile(e.target.value)} placeholder="Mobile (optional)" className="px-3 py-2 border rounded-md" />
              <select value={newUserRole} onChange={(e) => setNewUserRole(e.target.value)} className="px-3 py-2 border rounded-md bg-white">
                <option value="customer">Customer</option>
                <option value="business">Business / Dealer</option>
                <option value="admin">Super Admin</option>
              </select>
              <input type="password" required minLength={8} value={newUserPassword} onChange={(e) => setNewUserPassword(e.target.value)} placeholder="Password (8+ chars)" className="px-3 py-2 border rounded-md" />
            </div>
            <button type="submit" className="px-4 py-2 rounded-md bg-[#0B2D6B] text-white text-xs font-semibold cursor-pointer">
              Create Account
            </button>
          </form>

          <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-4">
            <div className="flex flex-wrap justify-between items-center gap-3">
              <h2 className="text-lg font-bold text-[#0B2D6B] font-heading">Users &amp; Account Roles ({filteredUsers.length})</h2>
              <div className="flex flex-wrap gap-2">
                <input type="text" value={userQuery} onChange={(e) => setUserQuery(e.target.value)} placeholder="Search name, email, mobile..." className="px-3 py-1.5 text-xs border rounded" />
                <select value={userRoleFilter} onChange={(e) => setUserRoleFilter(e.target.value)} className="px-3 py-1.5 text-xs border rounded bg-white">
                  <option value="all">All Roles</option>
                  <option value="customer">Customers (Buyers &amp; Individual Sellers)</option>
                  <option value="business">Businesses &amp; Dealers</option>
                  <option value="admin">Admins</option>
                </select>
                <button
                  type="button"
                  onClick={() =>
                    downloadCsv(
                      "motormap-users.csv",
                      ["ID", "Name", "Email", "Mobile", "Role", "Verified", "Active", "Created"],
                      filteredUsers.map((u) => [u.id, u.name, u.email, u.mobile, u.role, u.email_verified, u.is_active, u.created_at])
                    )
                  }
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded border text-xs font-semibold text-[#0B2D6B] hover:bg-[#F5F7FA] cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" /> CSV
                </button>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-[#F5F7FA] text-[#667085] uppercase">
                  <tr>
                    <th className="p-3">Name</th>
                    <th className="p-3">Contact</th>
                    <th className="p-3">Role</th>
                    <th className="p-3">Verified / Active</th>
                    <th className="p-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {filteredUsers.map((u) => (
                    <tr key={u.id}>
                      <td className="p-3 font-bold text-[#0B2D6B]">
                        {u.name} {u.id === user.id && <span className="text-[10px] text-[#FF6B00] font-semibold">(You)</span>}
                      </td>
                      <td className="p-3">{u.email} · {u.mobile || "No mobile"}</td>
                      <td className="p-3">
                        <select
                          value={u.role}
                          disabled={u.id === user.id}
                          onChange={async (e) => {
                            const nextRole = e.target.value;
                            if (await runPatch({ entity: "user", id: u.id, isActive: Boolean(u.is_active), role: nextRole }, `Updated ${u.name}'s role to ${nextRole}.`)) {
                              setUsers((prev) => prev.map((x) => (x.id === u.id ? { ...x, role: nextRole } : x)));
                            }
                          }}
                          className="px-2 py-1 border rounded bg-white font-semibold uppercase disabled:opacity-60"
                        >
                          <option value="customer">customer</option>
                          <option value="business">business</option>
                          <option value="admin">admin</option>
                        </select>
                      </td>
                      <td className="p-3">{u.email_verified ? "Verified" : "Unverified"} · {u.is_active ? "Active" : "Suspended"}</td>
                      <td className="p-3 flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          disabled={u.id === user.id}
                          onClick={async () => {
                            if (await runPatch({ entity: "user", id: u.id, isActive: !u.is_active }, `Updated ${u.name}'s account status.`)) {
                              setUsers((prev) => prev.map((x) => (x.id === u.id ? { ...x, is_active: x.is_active ? 0 : 1 } : x)));
                            }
                          }}
                          className="px-2.5 py-1 rounded border font-semibold cursor-pointer disabled:opacity-50"
                        >
                          {u.is_active ? "Suspend" : "Activate"}
                        </button>
                        {!u.email_verified && (
                          <button
                            type="button"
                            onClick={async () => {
                              if (await runPatch({ entity: "user", id: u.id, isActive: Boolean(u.is_active), emailVerified: true }, `Verified ${u.email}.`)) {
                                setUsers((prev) => prev.map((x) => (x.id === u.id ? { ...x, email_verified: 1 } : x)));
                              }
                            }}
                            className="px-2.5 py-1 rounded bg-emerald-600 text-white font-semibold cursor-pointer"
                          >
                            Verify Email
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => { setResetPwdUser({ id: u.id, name: u.name }); setResetPwdValue(""); }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#F5F7FA] border font-semibold text-[#0B2D6B] cursor-pointer"
                        >
                          <KeyRound className="w-3 h-3" /> Reset Password
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {tab === "packages" && (
        <AdminPackagesTab
          packages={packages}
          setPackages={setPackages}
          subscriptions={subscriptions}
          users={users}
          settings={settings}
          onSavePackage={async (p) => {
            await runPatch(
              {
                entity: "package",
                id: p.id,
                name: p.name,
                priceInr: p.price_inr,
                durationDays: p.duration_days,
                listingLimit: p.listing_limit,
                featuredCredits: p.featured_credits,
                description: p.description,
                isPopular: p.is_popular,
                isActive: p.is_active,
              },
              `Updated ${p.name}.`
            );
          }}
          onAddPackage={async (pkg) => {
            const res = await runPatch({ entity: "package_add", ...pkg }, `Created package ${pkg.name}.`);
            if (res?.pkg) {
              setPackages((prev) => [...prev, res.pkg]);
              return true;
            }
            return Boolean(res);
          }}
          onGrantSubscription={async (userId, packageId) => {
            const res = await runPatch({ entity: "subscription_grant", userId, packageId }, "Subscription granted.");
            if (res?.subscription) {
              setSubscriptions((prev) => [res.subscription, ...prev]);
              return true;
            }
            return Boolean(res);
          }}
          onUpdateSubscription={async (id, status) => {
            if (await runPatch({ entity: "subscription_update", id, status }, `Subscription #${id} set to ${status}.`)) {
              setSubscriptions((prev) => prev.map((s) => (s.id === id ? { ...s, status } : s)));
            }
          }}
        />
      )}

      {tab === "payments" && <AdminPaymentsTab payments={payments} />}

      {/* WEBSITE SETTINGS */}
      {tab === "settings" && (
        <form onSubmit={saveSettings} className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-4 max-w-3xl">
          <h2 className="text-lg font-bold text-[#0B2D6B] font-heading">Website Settings &amp; Launch Configuration</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">Launch Billing Mode</label>
              <select
                value={settings.free_launch_mode ?? "1"}
                onChange={(e) => setSettings({ ...settings, free_launch_mode: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md bg-white"
              >
                <option value="1">Free Tamil Nadu Launch (₹0 Listings &amp; Directory)</option>
                <option value="0">Paid Monetization Plans Enabled</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">Visitor Login Prompt Delay (seconds)</label>
              <input
                type="number"
                min={5}
                max={120}
                value={settings.visitor_prompt_seconds ?? "15"}
                onChange={(e) => setSettings({ ...settings, visitor_prompt_seconds: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">Homepage Announcement Bar</label>
              <input
                type="text"
                value={settings.announcement_text ?? ""}
                onChange={(e) => setSettings({ ...settings, announcement_text: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">Support Email</label>
              <input
                type="email"
                value={settings.support_email ?? ""}
                onChange={(e) => setSettings({ ...settings, support_email: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">Instagram URL</label>
              <input
                type="url"
                value={settings.instagram_url ?? ""}
                onChange={(e) => setSettings({ ...settings, instagram_url: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">Facebook URL</label>
              <input
                type="url"
                value={settings.facebook_url ?? ""}
                onChange={(e) => setSettings({ ...settings, facebook_url: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">YouTube URL</label>
              <input
                type="url"
                value={settings.youtube_url ?? ""}
                onChange={(e) => setSettings({ ...settings, youtube_url: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">LinkedIn URL</label>
              <input
                type="url"
                value={settings.linkedin_url ?? ""}
                onChange={(e) => setSettings({ ...settings, linkedin_url: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md"
              />
            </div>
          </div>
          <button type="submit" className="px-5 py-2.5 rounded-md bg-[#0B2D6B] hover:bg-[#071E4A] text-white text-sm font-semibold cursor-pointer">
            Save Website Settings
          </button>
        </form>
      )}

      {tab === "support" && (
        <AdminSupportTab
          reports={reports}
          tickets={tickets}
          onUpdateReport={async (id, status, pauseVehicle) => {
            if (await runPatch({ entity: "report", id, status, pauseVehicle }, `Report #${id} marked ${status}.`)) {
              setReports((prev) => prev.map((x) => (x.id === id ? { ...x, status, vehicle_status: pauseVehicle ? "paused" : x.vehicle_status } : x)));
              if (pauseVehicle) router.refresh();
            }
          }}
          onUpdateTicket={async (id, status, adminNotes) => {
            if (await runPatch({ entity: "support", id, status, adminNotes }, `Ticket #${id} updated to ${status}.`)) {
              setTickets((prev) => prev.map((x) => (x.id === id ? { ...x, status, admin_notes: adminNotes } : x)));
            }
          }}
          onDeleteTicket={async (id) => {
            if (!window.confirm("Delete this support ticket?")) return;
            if (await runPatch({ entity: "support_delete", id }, `Deleted ticket #${id}.`)) {
              setTickets((prev) => prev.filter((x) => x.id !== id));
            }
          }}
        />
      )}

      {/* Rejection Reason Modal */}
      {rejectModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg border border-[#E4E7EC] max-w-md w-full p-5 space-y-4 shadow-xl">
            <h3 className="text-base font-bold text-[#0B2D6B]">Reject Listing(s): {rejectModal.label}</h3>
            <textarea
              rows={3}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              className="w-full px-3 py-2 text-sm border rounded-md"
              placeholder="Enter reason shown to seller..."
            />
            <div className="flex justify-end gap-2 text-xs">
              <button type="button" onClick={() => setRejectModal(null)} className="px-3 py-2 rounded border font-semibold cursor-pointer">Cancel</button>
              <button
                type="button"
                onClick={async () => {
                  const target = rejectModal;
                  setRejectModal(null);
                  if (target.ids.length === 1) await moderateVehicle(target.ids[0], "rejected", rejectReason);
                  else await runBulkVehicles("rejected", rejectReason);
                }}
                className="px-4 py-2 rounded bg-amber-600 text-white font-semibold cursor-pointer"
              >
                Confirm Reject
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Password Reset Modal */}
      {resetPwdUser && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg border border-[#E4E7EC] max-w-md w-full p-5 space-y-4 shadow-xl">
            <h3 className="text-base font-bold text-[#0B2D6B]">Reset Password for {resetPwdUser.name}</h3>
            <input
              type="password"
              minLength={8}
              value={resetPwdValue}
              onChange={(e) => setResetPwdValue(e.target.value)}
              placeholder="Enter new password (min 8 characters)"
              className="w-full px-3 py-2 text-sm border rounded-md"
            />
            <div className="flex justify-end gap-2 text-xs">
              <button type="button" onClick={() => setResetPwdUser(null)} className="px-3 py-2 rounded border font-semibold cursor-pointer">Cancel</button>
              <button
                type="button"
                onClick={async () => {
                  if (resetPwdValue.length < 8) {
                    setFeedback({ type: "err", text: "Password must be at least 8 characters." });
                    return;
                  }
                  if (await runPatch({ entity: "user_reset_password", id: resetPwdUser.id, password: resetPwdValue }, `Password updated for ${resetPwdUser.name}.`)) {
                    setResetPwdUser(null);
                    setResetPwdValue("");
                  }
                }}
                className="px-4 py-2 rounded bg-[#0B2D6B] text-white font-semibold cursor-pointer"
              >
                Save New Password
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
