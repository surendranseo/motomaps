import { notifyRealtimeUpdate } from "@/components/common/RealtimeSync";

export async function adminPatchRequest(payload: Record<string, any>): Promise<{ ok: boolean; data?: any; error?: string }> {
  try {
    const res = await fetch("/api/admin/", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return { ok: false, error: data?.error || `Request failed (${res.status})` };
    }
    notifyRealtimeUpdate();
    return { ok: true, data };
  } catch {
    return { ok: false, error: "Network error while contacting admin API." };
  }
}

export function downloadCsv(filename: string, headers: string[], rows: Array<Array<string | number | null | undefined>>) {
  const escape = (val: string | number | null | undefined) => {
    const str = String(val ?? "");
    return `"${str.replace(/"/g, '""')}"`;
  };
  const csv = [headers.map(escape).join(","), ...rows.map((r) => r.map(escape).join(","))].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function statusPillClass(status: string): string {
  switch (status) {
    case "active":
    case "approved":
    case "resolved":
    case "paid":
    case "closed":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "submitted":
    case "under_review":
    case "pending":
    case "pending_claim":
    case "in_progress":
    case "new":
    case "reviewed":
      return "bg-amber-50 text-amber-800 border-amber-200";
    case "rejected":
    case "open":
    case "failed":
    case "cancelled":
      return "bg-red-50 text-red-700 border-red-200";
    default:
      return "bg-[#F5F7FA] text-[#475467] border-[#E4E7EC]";
  }
}
