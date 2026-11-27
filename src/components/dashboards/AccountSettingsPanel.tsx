"use client";

import React, { useState } from "react";
import { CheckCircle2 } from "lucide-react";

export function AccountSettingsPanel({
  user,
  districts,
}: {
  user: { id: number; name: string; email: string | null; mobile: string | null; districtId: number | null };
  districts: { id: number; name: string }[];
}) {
  const [name, setName] = useState(user.name);
  const [districtId, setDistrictId] = useState(user.districtId ? String(user.districtId) : "");
  const [msg, setMsg] = useState("");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [pwMsg, setPwMsg] = useState("");
  const [pwErr, setPwErr] = useState("");

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    const res = await fetch("/api/auth/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, districtId: districtId ? Number(districtId) : null }),
    });
    if (res.ok) setMsg("Profile details updated.");
  }

  async function changePassword(e: React.FormEvent) {
    e.preventDefault();
    setPwMsg("");
    setPwErr("");
    const res = await fetch("/api/auth/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "change_password", currentPassword, newPassword }),
    });
    const data = await res.json();
    if (!res.ok) {
      setPwErr(data.error || "Password update failed.");
    } else {
      setPwMsg("Password changed successfully.");
      setCurrentPassword("");
      setNewPassword("");
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <form onSubmit={saveProfile} className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-4">
        <h2 className="text-lg font-bold text-[#0B2D6B] font-heading">Account Profile</h2>
        {msg && (
          <p className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 p-2.5 rounded flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" />
            {msg}
          </p>
        )}
        <div>
          <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">Full Name</label>
          <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-[#667085] mb-1">Email</label>
            <input type="text" disabled value={user.email || ""} className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md bg-[#F5F7FA]" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#667085] mb-1">Mobile</label>
            <input type="text" disabled value={user.mobile || ""} className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md bg-[#F5F7FA]" />
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">Home District</label>
          <select value={districtId} onChange={(e) => setDistrictId(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md bg-white">
            <option value="">Select District</option>
            {districts.map((d) => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>
        </div>
        <button type="submit" className="px-4 py-2 rounded-md bg-[#0B2D6B] text-white text-sm font-semibold cursor-pointer">
          Save Profile
        </button>
      </form>

      <form onSubmit={changePassword} className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-4">
        <h2 className="text-lg font-bold text-[#0B2D6B] font-heading">Security &amp; Password</h2>
        {pwErr && <p className="text-xs text-red-700 bg-red-50 border border-red-200 p-2.5 rounded">{pwErr}</p>}
        {pwMsg && <p className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 p-2.5 rounded">{pwMsg}</p>}
        <div>
          <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">Current Password</label>
          <input type="password" required value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#0B2D6B] mb-1">New Password (min 8 chars)</label>
          <input type="password" required minLength={8} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md" />
        </div>
        <button type="submit" className="px-4 py-2 rounded-md bg-[#FF6B00] text-white text-sm font-semibold cursor-pointer">
          Update Password
        </button>
      </form>
    </div>
  );
}
