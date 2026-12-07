export type AdminTab =
  | "dashboard"
  | "seva"
  | "donations"
  | "devotees"
  | "utsav"
  | "pages"
  | "builder"
  | "gallery"
  | "trustees"
  | "admins"
  | "settings";

export const dailyAartiSchedule = [
  { name: "Kakad Aarti", marathi: "काकड आरती", time: "6:00 AM", status: "Completed" },
  { name: "Madhyana Aarti", marathi: "दुपारची आरती", time: "12:00 PM", status: "Completed" },
  { name: "Dhoop Aarti", marathi: "धूप आरती", time: "7:00 PM", status: "Next" },
  { name: "Shej Aarti", marathi: "शेज आरती", time: "9:30 PM", status: "Scheduled" },
];

export function getInitials(name: string) {
  const parts = name
    .replace(/^(Shri|Smt\.?|Dr\.?|Pt\.?)\s+/i, "")
    .trim()
    .split(/\s+/);
  return ((parts[0]?.[0] || "") + (parts[1]?.[0] || "")).toUpperCase() || "SM";
}
