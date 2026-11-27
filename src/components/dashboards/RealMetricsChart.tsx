import React from "react";

export function RealMetricsChart({
  title,
  series,
  color = "#0B2D6B",
}: {
  title: string;
  series: { label: string; value: number }[];
  color?: string;
}) {
  const max = Math.max(1, ...series.map((s) => s.value));

  return (
    <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-[#0B2D6B] font-heading">{title}</h3>
        <span className="text-xs text-[#667085]">Tracked database events</span>
      </div>

      {series.length === 0 ? (
        <p className="text-xs text-[#667085] py-8 text-center">No tracked activity recorded yet.</p>
      ) : (
        <div className="space-y-2.5">
          {series.map((item) => (
            <div key={item.label} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[#172033] truncate pr-4">{item.label}</span>
                <span className="font-bold text-[#0B2D6B] tabular-nums">{item.value}</span>
              </div>
              <div className="w-full h-2.5 bg-[#F5F7FA] rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${Math.max(4, Math.round((item.value / max) * 100))}%`,
                    backgroundColor: color,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
