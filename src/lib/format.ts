export function formatINR(amount: number | null | undefined): string {
  if (amount == null || Number.isNaN(amount)) return "₹0";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatINRCompact(amount: number): string {
  if (amount >= 10000000) {
    return `₹${(amount / 10000000).toFixed(2).replace(/\.00$/, "")} Cr`;
  }
  if (amount >= 100000) {
    return `₹${(amount / 100000).toFixed(2).replace(/\.00$/, "")} Lakh`;
  }
  return formatINR(amount);
}

export function formatKm(km: number | null | undefined): string {
  if (km == null) return "N/A";
  return `${new Intl.NumberFormat("en-IN").format(km)} km`;
}

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return "";
  const d = new Date(iso.replace(" ", "T") + (iso.includes("T") ? "" : "Z"));
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function statusBadgeLabel(status: string): string {
  const map: Record<string, string> = {
    draft: "Draft",
    payment_pending: "Payment Pending",
    submitted: "Submitted",
    under_review: "Under Review",
    active: "Active",
    rejected: "Rejected",
    expired: "Expired",
    paused: "Paused",
    sold: "Sold",
  };
  return map[status] || status;
}
