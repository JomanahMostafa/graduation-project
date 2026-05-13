import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  TrendingUp,
  AlertCircle,
  Clock,
  Plus,
  ChevronDown,
  CalendarDays,
  SlidersHorizontal,
  Download,
  MoreVertical,
  ChevronLeft,
  ChevronRight,
  Info,
  DollarSign,
  Receipt,
  Banknote,
  CheckCircle2,
  XCircle,
  RefreshCw,
  AlertTriangle,
} from "lucide-react";

/* ─── Animation helper ────────────────────────────────────────────────────── */
const fadeUp = (delay = 0) => ({
  animation: `fade-slide-up 0.5s cubic-bezier(0.22,1,0.36,1) ${delay}s both`,
});

/* ─── Invoice data ────────────────────────────────────────────────────────── */
const INVOICES = [
  {
    id: "#INV-8902",
    guest: "Nada Mohammed",
    email: "nada.m@example.com",
    initials: "NM",
    room: "Suite 405",
    date: "Oct 12, 2023",
    amount: "$1,240.00",
    status: "paid",
  },
  {
    id: "#INV-8901",
    guest: "Jomanah Mostafa",
    email: "j.mosta@corporate.com",
    initials: "JL",
    room: "Room 212",
    date: "Oct 12, 2023",
    amount: "$450.00",
    status: "pending",
  },
  {
    id: "#INV-8899",
    guest: "Beshoy Kamal",
    email: "beth@knight.travel",
    initials: "BK",
    room: "Deluxe 108",
    date: "Oct 10, 2023",
    amount: "$2,100.00",
    status: "overdue",
  },
  {
    id: "#INV-8898",
    guest: "Mohammed",
    email: "m.reed@outlook.com",
    initials: "MR",
    room: "Penthouse 1",
    date: "Oct 09, 2023",
    amount: "$3,500.00",
    status: "refunded",
  },
];

/* ─── Status config ───────────────────────────────────────────────────────── */
const STATUS_CFG = {
  paid: {
    label: "Paid",
    cls: "bg-emerald-50 text-emerald-700 border border-emerald-200",
    dot: "bg-emerald-500",
    icon: CheckCircle2,
  },
  pending: {
    label: "Pending",
    cls: "bg-violet-50 text-violet-700 border border-violet-200",
    dot: "bg-violet-400",
    icon: Clock,
  },
  overdue: {
    label: "Overdue",
    cls: "bg-rose-50 text-rose-700 border border-rose-200",
    dot: "bg-rose-500",
    icon: AlertTriangle,
  },
  refunded: {
    label: "Refunded",
    cls: "bg-gray-100 text-gray-500 border border-gray-200",
    dot: "bg-gray-400",
    icon: RefreshCw,
  },
};

/* ─── Avatar colour map ───────────────────────────────────────────────────── */
const AVATAR_CLR = {
  NM: "from-[#0052CC] to-blue-400",
  JL: "from-violet-500 to-violet-700",
  BK: "from-rose-500 to-rose-700",
  MR: "from-slate-500 to-slate-700",
};

/* ─── Reusable pieces ─────────────────────────────────────────────────────── */
function GuestAvatar({ initials }) {
  return (
    <div
      className={`w-9 h-9 rounded-full bg-gradient-to-br ${
        AVATAR_CLR[initials] || "from-[#0052CC] to-purple-600"
      } flex items-center justify-center text-white text-xs font-bold shrink-0 ring-2 ring-white shadow-sm`}
    >
      {initials}
    </div>
  );
}

function StatusBadge({ status }) {
  const cfg = STATUS_CFG[status] || STATUS_CFG.pending;
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold ${cfg.cls}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
      {cfg.label}
    </span>
  );
}

function FilterDropdown({ label, icon: Icon }) {
  const [open, setOpen] = useState(false);
  return (
    <button
      type="button"
      onClick={() => setOpen((v) => !v)}
      className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-gray-200 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors shadow-sm whitespace-nowrap"
    >
      {Icon && <Icon className="w-4 h-4 text-gray-400" />}
      {label}
      <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
    </button>
  );
}

/* ─── Overview metric card ────────────────────────────────────────────────── */
function MetricCard({ icon: Icon, iconBg, iconColor, title, amount, badge, badgeColor, sub, delay }) {
  return (
    <div
      style={fadeUp(delay)}
      className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 hover:shadow-md transition-shadow duration-300 flex flex-col gap-3"
    >
      <div className="flex items-start justify-between">
        <div className={`w-11 h-11 rounded-xl ${iconBg} flex items-center justify-center shrink-0`}>
          <Icon className={`w-5 h-5 ${iconColor}`} />
        </div>
        {badge && (
          <span className={`text-xs font-bold ${badgeColor} flex items-center gap-1`}>
            {badge}
          </span>
        )}
      </div>
      <div>
        <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400">{title}</p>
        <p className="text-2xl font-bold text-gray-900 tabular-nums mt-1">{amount}</p>
        {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
      </div>
    </div>
  );
}

/* ─── Main Payment Page ───────────────────────────────────────────────────── */
export default function PaymentPage() {
  const navigate = useNavigate();
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [showStatusMenu, setShowStatusMenu] = useState(false);

  const statusOptions = ["All Status", "Paid", "Pending", "Overdue", "Refunded"];

  const filtered =
    statusFilter === "All Status"
      ? INVOICES
      : INVOICES.filter(
          (inv) => inv.status === statusFilter.toLowerCase()
        );

  return (
    <div className="space-y-6">
      {/* ── Page header ──────────────────────────────────────────────────── */}
      <div
        style={fadeUp(0)}
        className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"
      >
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 tracking-tight">
            Invoices &amp; Billing
          </h1>
          <p className="text-gray-500 text-sm mt-1.5">
            Manage guest folios and property revenue.
          </p>
        </div>
        <button
          type="button"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0052CC] hover:bg-[#0047b3] text-white text-sm font-semibold shadow-sm transition-all active:scale-[0.98] shrink-0"
        >
          <Plus className="w-4 h-4" />
          Create Invoice
        </button>
      </div>

      {/* ── Overview cards ───────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <MetricCard
          icon={DollarSign}
          iconBg="bg-emerald-50"
          iconColor="text-emerald-600"
          title="Total Revenue"
          amount="$128,430.00"
          badge={
            <span className="inline-flex items-center gap-1 text-emerald-600 text-xs font-bold">
              <TrendingUp className="w-3.5 h-3.5" />
              +12.5%
            </span>
          }
          delay={0.06}
        />
        <MetricCard
          icon={Receipt}
          iconBg="bg-rose-50"
          iconColor="text-rose-500"
          title="Outstanding Invoices"
          amount="$14,205.50"
          badge={
            <span className="inline-flex items-center gap-1 text-rose-600 text-xs font-bold">
              <AlertCircle className="w-3.5 h-3.5" />
              8 overdue
            </span>
          }
          delay={0.12}
        />
        <MetricCard
          icon={Banknote}
          iconBg="bg-blue-50"
          iconColor="text-[#0052CC]"
          title="Recent Payments"
          amount="$8,940.00"
          badge={
            <span className="inline-flex items-center gap-1 text-gray-400 text-xs font-semibold">
              <Clock className="w-3.5 h-3.5" />
              Last 24h
            </span>
          }
          delay={0.18}
        />
      </div>

      {/* ── Invoices table ────────────────────────────────────────────────── */}
      <div
        style={fadeUp(0.22)}
        className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden"
      >
        {/* Toolbar */}
        <div className="flex flex-wrap items-center gap-2 px-5 py-4 border-b border-gray-100">
          {/* Status filter */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowStatusMenu((v) => !v)}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-gray-200 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors shadow-sm"
            >
              {statusFilter}
              <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
            </button>
            {showStatusMenu && (
              <div className="absolute top-full mt-1 left-0 z-30 bg-white rounded-xl shadow-xl border border-gray-100 py-1.5 min-w-[160px]">
                {statusOptions.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => { setStatusFilter(opt); setShowStatusMenu(false); }}
                    className={`w-full text-left px-4 py-2 text-sm transition-colors ${
                      statusFilter === opt
                        ? "text-[#0052CC] font-semibold bg-blue-50"
                        : "text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            )}
          </div>

          <FilterDropdown label="Date Range" icon={CalendarDays} />
          <FilterDropdown label="More Filters" icon={SlidersHorizontal} />

          <button
            type="button"
            className="ml-auto inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[#0052CC] hover:text-[#0047b3] transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px]">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/60">
                {["Invoice ID", "Guest Name", "Room", "Date", "Total Amount", "Status", "Actions"].map((h) => (
                  <th key={h} className="px-5 py-3 text-left">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
                      {h}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((inv, i) => (
                <tr
                  key={inv.id}
                  style={{
                    animation: `fade-slide-up 0.45s cubic-bezier(0.22,1,0.36,1) ${0.04 + i * 0.06}s both`,
                  }}
                  className="border-b border-gray-100 last:border-0 hover:bg-gray-50/60 transition-colors group cursor-pointer"
                  onClick={() => navigate(`/payment/${inv.guest.toLowerCase().replace(/\s+/g, "-")}`)}
                >
                  {/* Invoice ID */}
                  <td className="px-5 py-4">
                    <span className="text-sm font-bold text-[#0052CC] group-hover:underline underline-offset-2 cursor-pointer tabular-nums">
                      {inv.id}
                    </span>
                  </td>

                  {/* Guest */}
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <GuestAvatar initials={inv.initials} />
                      <div>
                        <p className="text-sm font-bold text-gray-900">{inv.guest}</p>
                        <p className="text-xs text-gray-400 mt-0.5">{inv.email}</p>
                      </div>
                    </div>
                  </td>

                  {/* Room */}
                  <td className="px-5 py-4">
                    <p className="text-sm font-semibold text-gray-700">{inv.room}</p>
                  </td>

                  {/* Date */}
                  <td className="px-5 py-4">
                    <p className="text-sm text-gray-600 tabular-nums">{inv.date}</p>
                  </td>

                  {/* Amount */}
                  <td className="px-5 py-4">
                    <p className="text-sm font-bold text-gray-900 tabular-nums">{inv.amount}</p>
                  </td>

                  {/* Status */}
                  <td className="px-5 py-4">
                    <StatusBadge status={inv.status} />
                  </td>

                  {/* Actions */}
                  <td className="px-5 py-4">
                    <button
                      type="button"
                      className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
                      aria-label="Actions"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <MoreVertical className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}

              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-gray-400 text-sm">
                    No invoices match the selected filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between px-5 py-4 border-t border-gray-100">
          <p className="text-sm text-gray-500">
            Showing{" "}
            <span className="font-semibold text-gray-800">1–{filtered.length}</span> of{" "}
            <span className="font-semibold text-gray-800">124</span> results
          </p>
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled
              className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-300"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            {[1, 2, 3].map((p) => (
              <button
                key={p}
                type="button"
                className={`w-8 h-8 flex items-center justify-center rounded-lg text-sm font-semibold transition-colors ${
                  p === 1
                    ? "bg-[#0052CC] text-white shadow-sm"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                {p}
              </button>
            ))}
            <span className="px-1 text-gray-400 text-sm">…</span>
            <button
              type="button"
              className="w-8 h-8 flex items-center justify-center rounded-lg text-sm font-semibold text-gray-600 hover:bg-gray-100 transition-colors"
            >
              12
            </button>
            <button
              type="button"
              className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* ── Billing Policy Update banner ─────────────────────────────────── */}
      <div
        style={fadeUp(0.3)}
        className="flex items-start gap-4 bg-blue-50 border border-blue-200 rounded-2xl px-5 py-4 shadow-sm"
      >
        <div className="w-8 h-8 rounded-lg bg-[#0052CC] flex items-center justify-center shrink-0 mt-0.5">
          <Info className="w-4 h-4 text-white" />
        </div>
        <div>
          <p className="text-sm font-bold text-[#0052CC]">Billing Policy Update</p>
          <p className="text-sm text-blue-700 mt-0.5 leading-relaxed">
            All invoices generated today will follow the updated tax regulation for Q4.
            Recent payments might take up to 2 hours to reflect in the daily summary
            dashboard.
          </p>
        </div>
      </div>
    </div>
  );
}
