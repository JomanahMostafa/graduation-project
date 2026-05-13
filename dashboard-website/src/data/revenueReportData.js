export const revenueReportMetrics = [
  {
    id: 1,
    title: "TOTAL REVENUE",
    value: 284500,
    format: "currency",
    change: "+8.4%",
    trend: "up",
    icon: "DollarSign",
    iconBg: "bg-blue-50",
    iconColor: "text-[#0052CC]",
  },
  {
    id: 2,
    title: "ROOM REVENUE",
    value: 198200,
    format: "currency",
    change: "+5.1%",
    trend: "up",
    icon: "BedDouble",
    iconBg: "bg-violet-50",
    iconColor: "text-violet-600",
  },
  {
    id: 3,
    title: "ANCILLARY",
    value: 62300,
    format: "currency",
    change: "-1.2%",
    trend: "down",
    icon: "Sparkles",
    iconBg: "bg-emerald-50",
    iconColor: "text-emerald-600",
  },
  {
    id: 4,
    title: "TAXES & FEES",
    value: 24000,
    format: "currency",
    change: "+2.0%",
    trend: "up",
    icon: "Receipt",
    iconBg: "bg-orange-50",
    iconColor: "text-orange-600",
  },
];

export const revenueReportChartData = [
  { day: "Mon", current: 8200, previous: 7600 },
  { day: "Tue", current: 9100, previous: 7800 },
  { day: "Wed", current: 7800, previous: 7200 },
  { day: "Thu", current: 10200, previous: 8800 },
  { day: "Fri", current: 12400, previous: 10100 },
  { day: "Sat", current: 13800, previous: 11200 },
  { day: "Sun", current: 11500, previous: 9800 },
];

export const revenueBySource = [
  { name: "Direct", value: 112400, color: "#0052CC" },
  { name: "OTA", value: 78400, color: "#7C3AED" },
  { name: "Walk-in", value: 28700, color: "#94A3B8" },
];

export const dailyRevenueRows = [
  { date: "May 01, 2026", room: "$18,200", service: "$3,400", taxes: "$2,100", total: "$23,700", status: "verified" },
  { date: "May 02, 2026", room: "$19,400", service: "$3,100", taxes: "$2,050", total: "$24,550", status: "verified" },
  { date: "May 03, 2026", room: "$17,800", service: "$2,900", taxes: "$1,980", total: "$22,680", status: "pending" },
  { date: "May 04, 2026", room: "$20,100", service: "$3,600", taxes: "$2,240", total: "$25,940", status: "verified" },
  { date: "May 05, 2026", room: "$21,300", service: "$3,800", taxes: "$2,310", total: "$27,410", status: "pending" },
];
