import React from "react";

export function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    Confirmed: "bg-emerald-50 text-emerald-700 border-emerald-200",
    Active: "bg-emerald-50 text-emerald-700 border-emerald-200",
    "80G Issued": "bg-emerald-50 text-emerald-700 border-emerald-200",
    Pending: "bg-amber-50 text-amber-800 border-amber-200",
    Upcoming: "bg-amber-50 text-amber-800 border-amber-200",
    Completed: "bg-[#6C141D]/10 text-[#6C141D] border-[#6C141D]/20",
    Published: "bg-emerald-50 text-emerald-700 border-emerald-200",
    Draft: "bg-stone-100 text-stone-600 border-stone-200",
  };
  const dotStyles: Record<string, string> = {
    Confirmed: "bg-emerald-500",
    Active: "bg-emerald-500",
    "80G Issued": "bg-emerald-500",
    Pending: "bg-amber-500",
    Upcoming: "bg-amber-500",
    Completed: "bg-[#6C141D]",
    Published: "bg-emerald-500",
    Draft: "bg-stone-400",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
        styles[status] || "bg-stone-100 text-stone-600 border-stone-200"
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dotStyles[status] || "bg-stone-400"}`} />
      {status}
    </span>
  );
}
