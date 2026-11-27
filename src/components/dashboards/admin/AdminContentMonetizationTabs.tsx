"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Download } from "lucide-react";
import { formatINR, formatDate } from "@/lib/format";
import { downloadCsv, statusPillClass } from "./adminUtils";

export function AdminContentBannersTab({
  banners,
  blogPosts,
  onSaveBanner,
  onToggleBanner,
  onDeleteBanner,
  onSaveBlogPost,
  onToggleBlogPost,
  onDeleteBlogPost,
}: {
  banners: any[];
  blogPosts: any[];
  onSaveBanner: (payload: { id: number | null; title: string; subtitle: string; ctaLabel: string; ctaUrl: string; placement: string }) => Promise<boolean>;
  onToggleBanner: (id: number, currentActive: number) => void;
  onDeleteBanner: (id: number) => void;
  onSaveBlogPost: (payload: { id: number | null; title: string; category: string; excerpt: string; content: string }) => Promise<boolean>;
  onToggleBlogPost: (id: number, currentPublished: number) => void;
  onDeleteBlogPost: (id: number) => void;
}) {
  const [bannerTitle, setBannerTitle] = useState("");
  const [bannerSubtitle, setBannerSubtitle] = useState("");
  const [bannerCtaLabel, setBannerCtaLabel] = useState("Explore Listings");
  const [bannerCtaUrl, setBannerCtaUrl] = useState("/vehicles/");
  const [bannerPlacement, setBannerPlacement] = useState("homepage_top");
  const [editingBannerId, setEditingBannerId] = useState<number | null>(null);

  const [blogTitle, setBlogTitle] = useState("");
  const [blogCat, setBlogCat] = useState("Buying Guide");
  const [blogExcerpt, setBlogExcerpt] = useState("");
  const [blogContent, setBlogContent] = useState("");
  const [editingBlogId, setEditingBlogId] = useState<number | null>(null);

  return (
    <div className="space-y-6">
      <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-4">
        <h2 className="text-lg font-bold text-[#0B2D6B] font-heading">
          {editingBannerId ? "Edit Promotional Banner" : "Add Homepage / Directory Banner"}
        </h2>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (
              await onSaveBanner({
                id: editingBannerId,
                title: bannerTitle,
                subtitle: bannerSubtitle,
                ctaLabel: bannerCtaLabel,
                ctaUrl: bannerCtaUrl,
                placement: bannerPlacement,
              })
            ) {
              setBannerTitle("");
              setBannerSubtitle("");
              setEditingBannerId(null);
            }
          }}
          className="space-y-3"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input type="text" required value={bannerTitle} onChange={(e) => setBannerTitle(e.target.value)} placeholder="Banner headline" className="px-3 py-2 text-sm border rounded-md" />
            <select value={bannerPlacement} onChange={(e) => setBannerPlacement(e.target.value)} className="px-3 py-2 text-sm border rounded-md bg-white">
              <option value="homepage_top">Homepage Top</option>
              <option value="district_sponsor">District Sponsor</option>
              <option value="category_sponsor">Category Sponsor</option>
              <option value="footer_promo">Footer Promo</option>
            </select>
          </div>
          <input type="text" value={bannerSubtitle} onChange={(e) => setBannerSubtitle(e.target.value)} placeholder="Subtitle / message" className="w-full px-3 py-2 text-sm border rounded-md" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input type="text" value={bannerCtaLabel} onChange={(e) => setBannerCtaLabel(e.target.value)} placeholder="Button label (e.g. List Free)" className="px-3 py-2 text-sm border rounded-md" />
            <input type="text" value={bannerCtaUrl} onChange={(e) => setBannerCtaUrl(e.target.value)} placeholder="Button URL (e.g. /sell/)" className="px-3 py-2 text-sm border rounded-md" />
          </div>
          <div className="flex gap-2">
            <button type="submit" className="px-4 py-2 rounded-md bg-[#FF6B00] text-white text-xs font-semibold cursor-pointer">
              {editingBannerId ? "Update Banner" : "Publish Banner"}
            </button>
            {editingBannerId && (
              <button type="button" onClick={() => { setEditingBannerId(null); setBannerTitle(""); setBannerSubtitle(""); }} className="px-4 py-2 rounded border text-xs cursor-pointer">
                Cancel
              </button>
            )}
          </div>
        </form>

        {banners.length > 0 && (
          <div className="space-y-2 pt-3 border-t">
            {banners.map((bn) => (
              <div key={bn.id} className="p-3 rounded bg-[#F5F7FA] border flex flex-wrap items-center justify-between gap-2 text-xs">
                <div>
                  <p className="font-bold text-[#0B2D6B]">{bn.title} <span className="text-[#667085] font-normal">({bn.placement})</span></p>
                  <p className="text-[#667085]">{bn.subtitle}</p>
                </div>
                <div className="flex gap-2">
                  <button type="button" onClick={() => onToggleBanner(bn.id, bn.is_active ?? 1)} className={`px-2.5 py-1 rounded font-semibold cursor-pointer ${(bn.is_active ?? 1) ? "bg-emerald-600 text-white" : "bg-white border"}`}>
                    {(bn.is_active ?? 1) ? "Active" : "Hidden"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingBannerId(bn.id);
                      setBannerTitle(bn.title);
                      setBannerSubtitle(bn.subtitle || "");
                      setBannerCtaLabel(bn.cta_label || "");
                      setBannerCtaUrl(bn.cta_url || "/");
                      setBannerPlacement(bn.placement || "homepage_top");
                    }}
                    className="px-2.5 py-1 rounded border bg-white font-semibold cursor-pointer"
                  >
                    Edit
                  </button>
                  <button type="button" onClick={() => onDeleteBanner(bn.id)} className="px-2.5 py-1 rounded bg-red-600 text-white font-semibold cursor-pointer">
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (await onSaveBlogPost({ id: editingBlogId, title: blogTitle, category: blogCat, excerpt: blogExcerpt, content: blogContent })) {
            setBlogTitle("");
            setBlogExcerpt("");
            setBlogContent("");
            setEditingBlogId(null);
          }
        }}
        className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-4"
      >
        <h2 className="text-lg font-bold text-[#0B2D6B] font-heading">
          {editingBlogId ? "Edit Article" : "Publish New Blog / Guide Article"}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input type="text" required value={blogTitle} onChange={(e) => setBlogTitle(e.target.value)} placeholder="Article Title" className="px-3 py-2 text-sm border rounded-md" />
          <input type="text" value={blogCat} onChange={(e) => setBlogCat(e.target.value)} placeholder="Category" className="px-3 py-2 text-sm border rounded-md" />
        </div>
        <input type="text" required value={blogExcerpt} onChange={(e) => setBlogExcerpt(e.target.value)} placeholder="Short excerpt" className="w-full px-3 py-2 text-sm border rounded-md" />
        <textarea rows={4} required value={blogContent} onChange={(e) => setBlogContent(e.target.value)} placeholder="Full article content..." className="w-full px-3 py-2 text-sm border rounded-md" />
        <div className="flex gap-2">
          <button type="submit" className="px-4 py-2 rounded-md bg-[#FF6B00] text-white text-xs font-semibold cursor-pointer">
            {editingBlogId ? "Update Article" : "Publish Article"}
          </button>
          {editingBlogId && (
            <button type="button" onClick={() => { setEditingBlogId(null); setBlogTitle(""); setBlogExcerpt(""); setBlogContent(""); }} className="px-4 py-2 rounded border text-xs cursor-pointer">
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-2">
        <h3 className="text-sm font-bold text-[#0B2D6B]">Articles &amp; Guides ({blogPosts.length})</h3>
        {blogPosts.map((p) => (
          <div key={p.id} className="p-3 rounded bg-[#F5F7FA] border flex flex-wrap items-center justify-between gap-2 text-xs">
            <div>
              <p className="font-bold text-[#0B2D6B]">{p.title}</p>
              <p className="text-[#667085]">{p.category} · /blog/{p.slug}/</p>
            </div>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => onToggleBlogPost(p.id, p.is_published ?? 1)} className={`px-2.5 py-1 rounded font-semibold cursor-pointer ${(p.is_published ?? 1) ? "bg-emerald-600 text-white" : "bg-white border"}`}>
                {(p.is_published ?? 1) ? "Published" : "Draft"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditingBlogId(p.id);
                  setBlogTitle(p.title);
                  setBlogCat(p.category);
                  setBlogExcerpt(p.excerpt);
                  setBlogContent(p.content);
                }}
                className="px-3 py-1 rounded border bg-white font-semibold cursor-pointer"
              >
                Edit
              </button>
              <button type="button" onClick={() => onDeleteBlogPost(p.id)} className="px-2.5 py-1 rounded bg-red-600 text-white font-semibold cursor-pointer">
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminPackagesTab({
  packages,
  setPackages,
  subscriptions,
  users,
  settings,
  onSavePackage,
  onAddPackage,
  onGrantSubscription,
  onUpdateSubscription,
}: {
  packages: any[];
  setPackages: React.Dispatch<React.SetStateAction<any[]>>;
  subscriptions: any[];
  users: any[];
  settings: Record<string, string>;
  onSavePackage: (pkg: any) => void;
  onAddPackage: (pkg: { name: string; targetRole: string; priceInr: number; durationDays: number; listingLimit: number; featuredCredits: number; description: string }) => Promise<boolean>;
  onGrantSubscription: (userId: number, packageId: number) => Promise<boolean>;
  onUpdateSubscription: (id: number, status: string) => void;
}) {
  const [newName, setNewName] = useState("");
  const [newRole, setNewRole] = useState("dealer");
  const [newPrice, setNewPrice] = useState(999);
  const [newDays, setNewDays] = useState(30);
  const [newLimit, setNewLimit] = useState(25);
  const [newCredits, setNewCredits] = useState(3);
  const [newDesc, setNewDesc] = useState("");
  const [grantUserId, setGrantUserId] = useState(String(users[0]?.id || ""));
  const [grantPkgId, setGrantPkgId] = useState(String(packages[0]?.id || ""));

  return (
    <div className="space-y-6">
      <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-4">
        <div className="flex flex-wrap justify-between items-center gap-2">
          <h2 className="text-lg font-bold text-[#0B2D6B] font-heading">Packages &amp; Plans (Future Monetization Ready)</h2>
          <span className="px-2.5 py-1 rounded bg-emerald-100 text-emerald-800 text-xs font-bold">
            {settings.free_launch_mode !== "0" ? "Free Launch Active — ₹0 Charged" : "Paid Checkout Active"}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {packages.map((p) => (
            <div key={p.id} className="p-4 rounded-lg border border-[#E4E7EC] space-y-2.5 text-xs">
              <div className="flex justify-between items-center gap-2">
                <input
                  type="text"
                  value={p.name}
                  onChange={(e) => setPackages((prev) => prev.map((x) => (x.id === p.id ? { ...x, name: e.target.value } : x)))}
                  className="font-bold text-sm text-[#0B2D6B] border rounded px-2 py-1 flex-1"
                />
                <span className="uppercase px-2 py-0.5 bg-[#F5F7FA] border rounded">{p.target_role}</span>
              </div>
              <div className="grid grid-cols-4 gap-2">
                <div>
                  <label className="text-[11px] text-[#667085]">Price (₹)</label>
                  <input type="number" value={p.price_inr} onChange={(e) => setPackages((prev) => prev.map((x) => (x.id === p.id ? { ...x, price_inr: Number(e.target.value) } : x)))} className="w-full px-2 py-1 border rounded" />
                </div>
                <div>
                  <label className="text-[11px] text-[#667085]">Days</label>
                  <input type="number" value={p.duration_days} onChange={(e) => setPackages((prev) => prev.map((x) => (x.id === p.id ? { ...x, duration_days: Number(e.target.value) } : x)))} className="w-full px-2 py-1 border rounded" />
                </div>
                <div>
                  <label className="text-[11px] text-[#667085]">Limit</label>
                  <input type="number" value={p.listing_limit} onChange={(e) => setPackages((prev) => prev.map((x) => (x.id === p.id ? { ...x, listing_limit: Number(e.target.value) } : x)))} className="w-full px-2 py-1 border rounded" />
                </div>
                <div>
                  <label className="text-[11px] text-[#667085]">Featured</label>
                  <input type="number" value={p.featured_credits ?? 0} onChange={(e) => setPackages((prev) => prev.map((x) => (x.id === p.id ? { ...x, featured_credits: Number(e.target.value) } : x)))} className="w-full px-2 py-1 border rounded" />
                </div>
              </div>
              <input
                type="text"
                value={p.description || ""}
                onChange={(e) => setPackages((prev) => prev.map((x) => (x.id === p.id ? { ...x, description: e.target.value } : x)))}
                placeholder="Package description"
                className="w-full px-2 py-1 border rounded"
              />
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div className="flex items-center gap-3">
                  <label className="inline-flex items-center gap-1 cursor-pointer">
                    <input type="checkbox" checked={Boolean(p.is_popular)} onChange={(e) => setPackages((prev) => prev.map((x) => (x.id === p.id ? { ...x, is_popular: e.target.checked ? 1 : 0 } : x)))} />
                    Popular
                  </label>
                  <label className="inline-flex items-center gap-1 cursor-pointer">
                    <input type="checkbox" checked={p.is_active !== 0} onChange={(e) => setPackages((prev) => prev.map((x) => (x.id === p.id ? { ...x, is_active: e.target.checked ? 1 : 0 } : x)))} />
                    Active
                  </label>
                </div>
                <button type="button" onClick={() => onSavePackage(p)} className="px-3 py-1.5 rounded bg-[#0B2D6B] text-white font-semibold cursor-pointer">
                  Save Package
                </button>
              </div>
            </div>
          ))}
        </div>

        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (await onAddPackage({ name: newName, targetRole: newRole, priceInr: newPrice, durationDays: newDays, listingLimit: newLimit, featuredCredits: newCredits, description: newDesc })) {
              setNewName("");
              setNewDesc("");
            }
          }}
          className="pt-4 border-t border-[#E4E7EC] space-y-3"
        >
          <h3 className="text-sm font-bold text-[#0B2D6B]">Create New Package</h3>
          <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 text-xs">
            <input type="text" required value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Plan name" className="sm:col-span-2 px-2.5 py-1.5 border rounded" />
            <select value={newRole} onChange={(e) => setNewRole(e.target.value)} className="px-2.5 py-1.5 border rounded bg-white">
              <option value="seller">Seller</option>
              <option value="dealer">Dealer</option>
              <option value="business">Business</option>
            </select>
            <input type="number" value={newPrice} onChange={(e) => setNewPrice(Number(e.target.value))} placeholder="Price ₹" className="px-2.5 py-1.5 border rounded" />
            <input type="number" value={newDays} onChange={(e) => setNewDays(Number(e.target.value))} placeholder="Days" className="px-2.5 py-1.5 border rounded" />
            <input type="number" value={newLimit} onChange={(e) => setNewLimit(Number(e.target.value))} placeholder="Limit" className="px-2.5 py-1.5 border rounded" />
          </div>
          <div className="flex flex-wrap gap-2 text-xs">
            <input type="number" value={newCredits} onChange={(e) => setNewCredits(Number(e.target.value))} placeholder="Featured credits" className="w-36 px-2.5 py-1.5 border rounded" />
            <input type="text" value={newDesc} onChange={(e) => setNewDesc(e.target.value)} placeholder="Description" className="flex-1 min-w-48 px-2.5 py-1.5 border rounded" />
            <button type="submit" className="px-4 py-1.5 rounded bg-[#FF6B00] text-white font-semibold cursor-pointer">Create Package</button>
          </div>
        </form>
      </div>

      <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-base font-bold text-[#0B2D6B] font-heading">Subscriptions ({subscriptions.length})</h3>
          <div className="flex flex-wrap gap-2 text-xs">
            <select value={grantUserId} onChange={(e) => setGrantUserId(e.target.value)} className="px-2.5 py-1.5 border rounded bg-white">
              {users.map((u) => <option key={u.id} value={u.id}>{u.name} ({u.email})</option>)}
            </select>
            <select value={grantPkgId} onChange={(e) => setGrantPkgId(e.target.value)} className="px-2.5 py-1.5 border rounded bg-white">
              {packages.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.target_role})</option>)}
            </select>
            <button type="button" onClick={() => onGrantSubscription(Number(grantUserId), Number(grantPkgId))} className="px-3 py-1.5 rounded bg-[#0B2D6B] text-white font-semibold cursor-pointer">
              Grant Plan
            </button>
          </div>
        </div>
        {subscriptions.length === 0 ? (
          <p className="text-xs text-[#667085]">No paid subscriptions yet — all dealerships and businesses enjoy free launch access.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#F5F7FA] text-[#667085] uppercase">
                <tr>
                  <th className="p-2.5">Account</th>
                  <th className="p-2.5">Plan</th>
                  <th className="p-2.5">Status</th>
                  <th className="p-2.5">Expires</th>
                  <th className="p-2.5">Manage</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {subscriptions.map((s) => (
                  <tr key={s.id}>
                    <td className="p-2.5 font-semibold">{s.user_name}</td>
                    <td className="p-2.5">{s.package_name || s.target_type}</td>
                    <td className="p-2.5"><span className={`px-2 py-0.5 rounded border font-semibold uppercase ${statusPillClass(s.status)}`}>{s.status}</span></td>
                    <td className="p-2.5">{s.expires_at ? formatDate(s.expires_at) : "Launch Free"}</td>
                    <td className="p-2.5">
                      <select value={s.status} onChange={(e) => onUpdateSubscription(s.id, e.target.value)} className="px-2 py-1 border rounded bg-white">
                        <option value="free_launch">free_launch</option>
                        <option value="active">active</option>
                        <option value="expired">expired</option>
                        <option value="cancelled">cancelled</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export function AdminPaymentsTab({ payments }: { payments: any[] }) {
  const [payQuery, setPayQuery] = useState("");
  const [payStatus, setPayStatus] = useState("all");

  const filtered = payments
    .filter((p) => (payStatus === "all" ? true : p.status === payStatus))
    .filter((p) => {
      const q = payQuery.trim().toLowerCase();
      return !q || (p.invoice_number || "").toLowerCase().includes(q) || (p.user_name || "").toLowerCase().includes(q);
    });

  const totalRevenue = payments.filter((p) => p.status === "paid").reduce((s, p) => s + (p.total_inr || 0), 0);
  const totalGst = payments.filter((p) => p.status === "paid").reduce((s, p) => s + (p.gst_inr || 0), 0);

  return (
    <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-4">
      <div className="flex flex-wrap justify-between items-center gap-3">
        <div>
          <h2 className="text-lg font-bold text-[#0B2D6B] font-heading">Payment Records (Future-Ready)</h2>
          <p className="text-xs text-[#667085]">
            Paid Total: <strong>{formatINR(totalRevenue)}</strong> · GST Collected: <strong>{formatINR(totalGst)}</strong>
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <input type="text" value={payQuery} onChange={(e) => setPayQuery(e.target.value)} placeholder="Search invoice or user..." className="px-3 py-1.5 text-xs border rounded-md" />
          <select value={payStatus} onChange={(e) => setPayStatus(e.target.value)} className="px-3 py-1.5 text-xs border rounded-md bg-white">
            <option value="all">All Statuses</option>
            <option value="paid">Paid</option>
            <option value="pending">Pending</option>
            <option value="failed">Failed</option>
            <option value="refunded">Refunded</option>
          </select>
          <button
            type="button"
            onClick={() =>
              downloadCsv(
                "motormap-payments.csv",
                ["Invoice", "User", "Type", "Total INR", "GST INR", "Method", "Status", "Date"],
                filtered.map((p) => [p.invoice_number, p.user_name, p.package_name || p.target_type, p.total_inr, p.gst_inr, p.payment_method, p.status, p.created_at])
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
              <th className="p-3">Invoice</th>
              <th className="p-3">User</th>
              <th className="p-3">Type</th>
              <th className="p-3">Amount + GST</th>
              <th className="p-3">Method</th>
              <th className="p-3">Status</th>
              <th className="p-3">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {filtered.map((pay) => (
              <tr key={pay.id}>
                <td className="p-3 font-mono font-bold text-[#0B2D6B]">{pay.invoice_number}</td>
                <td className="p-3">{pay.user_name}</td>
                <td className="p-3">{pay.package_name || pay.target_type}</td>
                <td className="p-3 font-bold tabular-nums">{formatINR(pay.total_inr)}</td>
                <td className="p-3">{pay.payment_method}</td>
                <td className="p-3"><span className={`px-2 py-0.5 rounded border font-semibold uppercase ${statusPillClass(pay.status)}`}>{pay.status}</span></td>
                <td className="p-3">{formatDate(pay.created_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function AdminSupportTab({
  reports,
  tickets,
  onUpdateReport,
  onUpdateTicket,
  onDeleteTicket,
}: {
  reports: any[];
  tickets: any[];
  onUpdateReport: (id: number, status: string, pauseVehicle?: boolean) => void;
  onUpdateTicket: (id: number, status: string, adminNotes: string) => void;
  onDeleteTicket: (id: number) => void;
}) {
  const [ticketNotes, setTicketNotes] = useState<Record<number, string>>({});

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-3">
        <h2 className="text-base font-bold text-[#0B2D6B] font-heading">Listing Reports ({reports.length})</h2>
        {reports.length === 0 ? (
          <p className="text-xs text-[#667085]">No listing reports.</p>
        ) : (
          reports.map((r) => (
            <div key={r.id} className="p-3 rounded bg-[#F5F7FA] border text-xs space-y-2">
              <div className="flex items-center justify-between gap-2">
                {r.vehicle_slug ? (
                  <Link href={`/vehicle/${r.vehicle_slug}/`} target="_blank" className="font-bold text-[#0B2D6B] hover:underline">
                    {r.vehicle_title || `Vehicle #${r.vehicle_id}`}
                  </Link>
                ) : (
                  <p className="font-bold text-[#0B2D6B]">{r.vehicle_title || `Vehicle #${r.vehicle_id}`}</p>
                )}
                <span className={`px-2 py-0.5 rounded border font-semibold uppercase ${statusPillClass(r.status)}`}>{r.status}</span>
              </div>
              <p className="text-red-700 font-medium">{r.reason}</p>
              {r.details && <p className="text-[#667085]">{r.details}</p>}
              <div className="flex flex-wrap gap-2 pt-1">
                <button type="button" onClick={() => onUpdateReport(r.id, "resolved")} className="px-2.5 py-1 rounded bg-emerald-600 text-white font-semibold cursor-pointer">
                  Resolve
                </button>
                <button type="button" onClick={() => onUpdateReport(r.id, "dismissed")} className="px-2.5 py-1 rounded border bg-white font-semibold cursor-pointer">
                  Dismiss
                </button>
                {r.vehicle_status !== "paused" && (
                  <button type="button" onClick={() => onUpdateReport(r.id, "resolved", true)} className="px-2.5 py-1 rounded bg-red-600 text-white font-semibold cursor-pointer">
                    Pause Vehicle &amp; Resolve
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-3">
        <h2 className="text-base font-bold text-[#0B2D6B] font-heading">Support Tickets ({tickets.length})</h2>
        {tickets.length === 0 ? (
          <p className="text-xs text-[#667085]">No support enquiries yet.</p>
        ) : (
          tickets.map((t) => {
            const noteVal = ticketNotes[t.id] !== undefined ? ticketNotes[t.id] : (t.admin_notes || "");
            return (
              <div key={t.id} className="p-3 rounded bg-[#F5F7FA] border text-xs space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-bold text-[#0B2D6B]">{t.subject}</p>
                  <span className={`px-2 py-0.5 rounded border font-semibold uppercase ${statusPillClass(t.status)}`}>{t.status}</span>
                </div>
                <p className="text-[#667085]">{t.name} ({t.email}) · {t.category}</p>
                <p className="text-[#172033]">{t.message}</p>
                <input
                  type="text"
                  value={noteVal}
                  onChange={(e) => setTicketNotes((prev) => ({ ...prev, [t.id]: e.target.value }))}
                  placeholder="Internal admin resolution notes..."
                  className="w-full px-2.5 py-1.5 bg-white border rounded text-xs"
                />
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={() => onUpdateTicket(t.id, "in_progress", noteVal)} className="px-2.5 py-1 rounded bg-amber-600 text-white font-semibold cursor-pointer">
                    In Progress
                  </button>
                  <button type="button" onClick={() => onUpdateTicket(t.id, "resolved", noteVal)} className="px-2.5 py-1 rounded bg-[#0B2D6B] text-white font-semibold cursor-pointer">
                    Mark Resolved
                  </button>
                  <button type="button" onClick={() => onDeleteTicket(t.id)} className="px-2.5 py-1 rounded bg-red-600 text-white font-semibold cursor-pointer">
                    Delete
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
