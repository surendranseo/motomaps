"use client";

import React from "react";
import { Check, X, ArrowRight, Eye, Phone, MessageSquare } from "lucide-react";
import { RealMetricsChart } from "../RealMetricsChart";
import { formatINR } from "@/lib/format";

export function AdminOverviewTab({
  settings,
  users,
  businesses,
  dealers,
  vehicles,
  districts,
  categories,
  enquiries,
  reports,
  tickets,
  analyticsRows,
  onSelectTab,
  onQuickApproveVehicle,
  onQuickApproveDealer,
  onQuickApproveBusiness,
}: {
  settings: Record<string, string>;
  users: any[];
  businesses: any[];
  dealers: any[];
  vehicles: any[];
  districts: any[];
  categories: any[];
  enquiries: any[];
  reports: any[];
  tickets: any[];
  analyticsRows: { event_type: string; count: number }[];
  onSelectTab: (tab: string) => void;
  onQuickApproveVehicle: (id: number, status: string) => void;
  onQuickApproveDealer: (id: number, status: "approved" | "rejected") => void;
  onQuickApproveBusiness: (id: number, status: "approved" | "rejected") => void;
}) {
  const pendingVehiclesList = vehicles.filter((v) => ["submitted", "under_review"].includes(v.status));
  const pendingDealersList = dealers.filter((d) => d.approval_status === "pending");
  const pendingBizList = businesses.filter((b) => b.approval_status === "pending");
  const activeVehiclesCount = vehicles.filter((v) => v.status === "active").length;
  const openAlerts = reports.filter((r) => r.status === "open").length + tickets.filter((t) => t.status === "open").length;
  const newEnquiriesCount = enquiries.filter((e) => e.lead_status === "new").length;

  const eventMap = Object.fromEntries(analyticsRows.map((r) => [r.event_type, r.count]));
  const totalViews = (eventMap.vehicle_view || 0) + (eventMap.dealer_view || 0) + (eventMap.business_view || 0);
  const totalPhoneClicks = (eventMap.vehicle_phone_click || 0) + (eventMap.dealer_phone_click || 0) + (eventMap.business_phone_click || 0);
  const totalWhatsappClicks = eventMap.vehicle_whatsapp_click || 0;

  const categoryChartSeries = categories.slice(0, 7).map((c) => ({
    label: c.name,
    value: vehicles.filter((v) => v.category_id === c.id).length,
  }));

  return (
    <div className="space-y-6">
      <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-200 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold text-emerald-900">
            {settings.free_launch_mode !== "0"
              ? "Free Tamil Nadu Launch Mode Active (Payment Gates Disabled)"
              : "Paid Monetization Plans Active"}
          </p>
          <p className="text-[11px] text-emerald-800">
            Change launch mode, visitor prompt delay ({settings.visitor_prompt_seconds || "15"}s), or social URLs under Website Settings.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onSelectTab("settings")}
          className="px-3 py-1.5 rounded bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer"
        >
          Website Settings
        </button>
      </div>

      {/* Clickable KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
        <button type="button" onClick={() => onSelectTab("users")} className="bg-white border border-[#E4E7EC] hover:border-[#00A3FF] rounded-lg p-4 text-left cursor-pointer transition-colors">
          <p className="text-xs text-[#667085]">Registered Users</p>
          <p className="text-2xl font-extrabold text-[#00A3FF] mt-1 tabular-nums">{users.length}</p>
          <p className="text-[11px] text-[#667085]">{users.filter((u) => u.is_active).length} active</p>
        </button>
        <button type="button" onClick={() => onSelectTab("dealers")} className="bg-white border border-[#E4E7EC] hover:border-[#0B2D6B] rounded-lg p-4 text-left cursor-pointer transition-colors">
          <p className="text-xs text-[#667085]">Businesses &amp; Dealers</p>
          <p className="text-2xl font-extrabold text-[#0B2D6B] mt-1 tabular-nums">{businesses.length + dealers.length}</p>
          <p className="text-[11px] text-[#667085]">{pendingBizList.length + pendingDealersList.length} pending</p>
        </button>
        <button type="button" onClick={() => onSelectTab("listings")} className="bg-white border border-[#E4E7EC] hover:border-[#0B2D6B] rounded-lg p-4 text-left cursor-pointer transition-colors">
          <p className="text-xs text-[#667085]">Total Listings</p>
          <p className="text-2xl font-extrabold text-[#0B2D6B] mt-1 tabular-nums">{vehicles.length}</p>
          <p className="text-[11px] text-emerald-700 font-semibold">{activeVehiclesCount} active</p>
        </button>
        <button type="button" onClick={() => onSelectTab("listings")} className="bg-white border border-[#E4E7EC] hover:border-[#FF6B00] rounded-lg p-4 text-left cursor-pointer transition-colors">
          <p className="text-xs text-[#667085]">Pending Approvals</p>
          <p className="text-2xl font-extrabold text-[#FF6B00] mt-1 tabular-nums">
            {pendingVehiclesList.length + pendingDealersList.length + pendingBizList.length}
          </p>
          <p className="text-[11px] text-[#667085]">{pendingVehiclesList.length} vehicles</p>
        </button>
        <button type="button" onClick={() => onSelectTab("enquiries")} className="bg-white border border-[#E4E7EC] hover:border-[#FF6B00] rounded-lg p-4 text-left cursor-pointer transition-colors">
          <p className="text-xs text-[#667085]">Enquiries</p>
          <p className="text-2xl font-extrabold text-[#0B2D6B] mt-1 tabular-nums">{enquiries.length}</p>
          <p className="text-[11px] text-[#FF6B00] font-semibold">{newEnquiriesCount} new</p>
        </button>
        <button type="button" onClick={() => onSelectTab("support")} className="bg-white border border-[#E4E7EC] hover:border-red-400 rounded-lg p-4 text-left cursor-pointer transition-colors">
          <p className="text-xs text-[#667085]">Reports &amp; Tickets</p>
          <p className="text-2xl font-extrabold text-red-700 mt-1 tabular-nums">{reports.length + tickets.length}</p>
          <p className="text-[11px] text-[#667085]">{openAlerts} open</p>
        </button>
      </div>

      {/* Live Engagement & Pending Moderation Queue */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-3">
          <h3 className="text-sm font-bold text-[#0B2D6B] font-heading">Platform Engagement (Tracked Events)</h3>
          <div className="space-y-2.5 text-xs">
            <div className="flex items-center justify-between p-2.5 rounded bg-[#F5F7FA] border border-[#E4E7EC]">
              <span className="inline-flex items-center gap-2 text-[#475467]"><Eye className="w-4 h-4 text-[#0B2D6B]" /> Total Listing &amp; Profile Views</span>
              <span className="font-extrabold text-[#0B2D6B] tabular-nums">{totalViews}</span>
            </div>
            <div className="flex items-center justify-between p-2.5 rounded bg-[#F5F7FA] border border-[#E4E7EC]">
              <span className="inline-flex items-center gap-2 text-[#475467]"><Phone className="w-4 h-4 text-emerald-700" /> Phone Reveal / Call Clicks</span>
              <span className="font-extrabold text-emerald-700 tabular-nums">{totalPhoneClicks}</span>
            </div>
            <div className="flex items-center justify-between p-2.5 rounded bg-[#F5F7FA] border border-[#E4E7EC]">
              <span className="inline-flex items-center gap-2 text-[#475467]"><MessageSquare className="w-4 h-4 text-[#FF6B00]" /> WhatsApp Lead Clicks</span>
              <span className="font-extrabold text-[#FF6B00] tabular-nums">{totalWhatsappClicks}</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#0B2D6B] font-heading">Pending Moderation Queue</h3>
            <button type="button" onClick={() => onSelectTab("listings")} className="inline-flex items-center gap-1 text-xs font-semibold text-[#FF6B00] cursor-pointer">
              Manage All <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          {pendingVehiclesList.length + pendingDealersList.length + pendingBizList.length === 0 ? (
            <p className="text-xs text-[#667085] py-4">No pending vehicles, dealers, or businesses waiting for approval.</p>
          ) : (
            <div className="space-y-2 max-h-48 overflow-y-auto text-xs">
              {pendingVehiclesList.slice(0, 4).map((v) => (
                <div key={`pv-${v.id}`} className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded bg-[#F5F7FA] border border-[#E4E7EC]">
                  <div>
                    <span className="px-1.5 py-0.5 rounded bg-blue-100 text-[#0B2D6B] text-[10px] font-bold mr-2">VEHICLE</span>
                    <strong className="text-[#0B2D6B]">{v.title}</strong> · <span className="text-[#667085]">{v.district_name} · {formatINR(v.price_inr)}</span>
                  </div>
                  <div className="flex gap-1.5">
                    <button type="button" onClick={() => onQuickApproveVehicle(v.id, "active")} className="inline-flex items-center gap-0.5 px-2 py-1 rounded bg-emerald-600 text-white font-semibold cursor-pointer">
                      <Check className="w-3 h-3" /> Approve
                    </button>
                    <button type="button" onClick={() => onQuickApproveVehicle(v.id, "rejected")} className="inline-flex items-center gap-0.5 px-2 py-1 rounded bg-amber-600 text-white font-semibold cursor-pointer">
                      <X className="w-3 h-3" /> Reject
                    </button>
                  </div>
                </div>
              ))}
              {pendingDealersList.slice(0, 3).map((d) => (
                <div key={`pd-${d.id}`} className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded bg-[#F5F7FA] border border-[#E4E7EC]">
                  <div>
                    <span className="px-1.5 py-0.5 rounded bg-orange-100 text-[#FF6B00] text-[10px] font-bold mr-2">DEALER</span>
                    <strong className="text-[#0B2D6B]">{d.name}</strong> · <span className="text-[#667085]">{d.district_name}</span>
                  </div>
                  <div className="flex gap-1.5">
                    <button type="button" onClick={() => onQuickApproveDealer(d.id, "approved")} className="px-2 py-1 rounded bg-emerald-600 text-white font-semibold cursor-pointer">Approve</button>
                    <button type="button" onClick={() => onQuickApproveDealer(d.id, "rejected")} className="px-2 py-1 rounded bg-amber-600 text-white font-semibold cursor-pointer">Reject</button>
                  </div>
                </div>
              ))}
              {pendingBizList.slice(0, 3).map((b) => (
                <div key={`pb-${b.id}`} className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded bg-[#F5F7FA] border border-[#E4E7EC]">
                  <div>
                    <span className="px-1.5 py-0.5 rounded bg-purple-100 text-purple-800 text-[10px] font-bold mr-2">BUSINESS</span>
                    <strong className="text-[#0B2D6B]">{b.name}</strong> · <span className="text-[#667085]">{b.category_name} · {b.district_name}</span>
                  </div>
                  <div className="flex gap-1.5">
                    <button type="button" onClick={() => onQuickApproveBusiness(b.id, "approved")} className="px-2 py-1 rounded bg-emerald-600 text-white font-semibold cursor-pointer">Approve</button>
                    <button type="button" onClick={() => onQuickApproveBusiness(b.id, "rejected")} className="px-2 py-1 rounded bg-amber-600 text-white font-semibold cursor-pointer">Reject</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RealMetricsChart title="Listings by Category" series={categoryChartSeries} color="#0B2D6B" />
        <RealMetricsChart
          title="Top Tamil Nadu Districts by Listings"
          series={districts
            .map((d) => ({ label: d.name, value: vehicles.filter((v) => v.district_id === d.id).length }))
            .sort((a, b) => b.value - a.value)
            .slice(0, 7)}
          color="#FF6B00"
        />
      </div>

      <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-3">
        <h3 className="text-base font-bold text-[#0B2D6B] font-heading">District-Wise Listing &amp; Business Statistics</h3>
        <div className="overflow-x-auto max-h-72">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#F5F7FA] text-[#667085] uppercase sticky top-0">
              <tr>
                <th className="p-2.5">District</th>
                <th className="p-2.5">Region</th>
                <th className="p-2.5">Listings</th>
                <th className="p-2.5">Dealers</th>
                <th className="p-2.5">Businesses</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {districts.map((d) => (
                <tr key={d.id}>
                  <td className="p-2.5 font-semibold text-[#0B2D6B]">{d.name}</td>
                  <td className="p-2.5 text-[#667085]">{d.region}</td>
                  <td className="p-2.5 tabular-nums font-bold">{vehicles.filter((v) => v.district_id === d.id).length}</td>
                  <td className="p-2.5 tabular-nums">{dealers.filter((dl) => dl.district_id === d.id).length}</td>
                  <td className="p-2.5 tabular-nums">{businesses.filter((b) => b.district_id === d.id).length}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
