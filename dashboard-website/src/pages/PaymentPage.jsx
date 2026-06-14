import React, { useState, useEffect, useCallback } from "react";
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
  RefreshCw,
  AlertTriangle,
  Loader2,
  Search,
  X,
  XCircle,
} from "lucide-react";
import { api } from "../utils/api";

/* ─── Animation helper ────────────────────────────────────────────────────── */
const fadeUp = (delay = 0) => ({
  animation: `fade-slide-up 0.5s cubic-bezier(0.22,1,0.36,1) ${delay}s both`,
});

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
  partial: {
    label: "Partial",
    cls: "bg-amber-50 text-amber-700 border border-amber-200",
    dot: "bg-amber-500",
    icon: AlertTriangle,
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
  cancelled: {
    label: "Cancelled",
    cls: "bg-red-50 text-red-700 border border-red-200",
    dot: "bg-red-500",
    icon: XCircle,
  },
};

/* ─── Avatar colour map ───────────────────────────────────────────────────── */
const AVATAR_COLORS = [
  "from-[#0052CC] to-blue-400",
  "from-slate-600 to-slate-400",
  "from-slate-500 to-slate-700",
  "from-gray-700 to-gray-500",
  "from-purple-600 to-indigo-500",
];

function GuestAvatar({ name }) {
  const initials = name
    ? name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .substring(0, 2)
        .toUpperCase()
    : "G";
  const charCodeSum = initials.charCodeAt(0) + (initials[1] ? initials.charCodeAt(1) : 0);
  const colorIndex = charCodeSum % AVATAR_COLORS.length;
  const gradient = AVATAR_COLORS[colorIndex];

  return (
    <div
      className={`w-9 h-9 rounded-full bg-gradient-to-br ${gradient} flex items-center justify-center text-white text-xs font-bold shrink-0 ring-2 ring-white shadow-sm`}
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

/* ─── Overview metric card ────────────────────────────────────────────────── */
function MetricCard({ icon: Icon, iconBg, iconColor, title, amount, badge, sub, delay }) {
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
          <span className="text-xs font-bold flex items-center gap-1">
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
  const [invoices, setInvoices] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [showStatusMenu, setShowStatusMenu] = useState(false);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Generate Invoice Modal state
  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [bookings, setBookings] = useState([]);
  const [selectedBookingId, setSelectedBookingId] = useState("");
  const [generating, setGenerating] = useState(false);
  const [generateError, setGenerateError] = useState("");

  const statusOptions = ["All Status", "Paid", "Pending", "Partial", "Overdue", "Refunded"];

  const fetchInvoices = useCallback(async () => {
    setLoading(true);
    try {
      let endpoint = `invoices/?page=${page}`;
      if (statusFilter !== "All Status") {
        endpoint += `&status=${statusFilter.toLowerCase()}`;
      }
      if (search) {
        endpoint += `&search=${encodeURIComponent(search)}`;
      }
      const data = await api.get(endpoint);
      setInvoices(data.results || []);
      setTotalPages(data.total_pages || 1);
      setTotalCount(data.count || 0);
    } catch (err) {
      console.error("Failed to load invoices", err);
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter, search]);

  const fetchStats = async () => {
    try {
      const data = await api.get("invoices/stats/");
      setStats(data);
    } catch (err) {
      console.error("Failed to load stats", err);
    }
  };

  const fetchBookings = async () => {
    try {
      const data = await api.get("bookings/?page_size=100");
      // Filter out bookings that already have an invoice
      // If the backend has a specific list, we use it, otherwise show all
      const results = data.results || data;
      setBookings(results.filter((b) => !b.invoice_id));
    } catch (err) {
      console.error("Failed to load bookings", err);
    }
  };

  useEffect(() => {
    fetchInvoices();
  }, [fetchInvoices]);

  useEffect(() => {
    fetchStats();
  }, []);

  const handleSearchChange = (e) => {
    setSearch(e.target.value);
    setPage(1);
  };

  const handleStatusFilterChange = (status) => {
    setStatusFilter(status);
    setPage(1);
    setShowStatusMenu(false);
  };

  const handleOpenGenerateModal = () => {
    fetchBookings();
    setShowGenerateModal(true);
    setGenerateError("");
    setSelectedBookingId("");
  };

  const handleGenerateInvoice = async (e) => {
    e.preventDefault();
    if (!selectedBookingId) return;
    setGenerating(true);
    setGenerateError("");
    try {
      const res = await api.post("invoices/generate/", { booking_id: selectedBookingId });
      setShowGenerateModal(false);
      fetchInvoices();
      fetchStats();
      navigate(`/payment/${res.invoice.id}`);
    } catch (err) {
      setGenerateError(err.message || "Failed to generate invoice");
    } finally {
      setGenerating(false);
    }
  };

  const exportCSV = () => {
    const baseUrl = import.meta.env.VITE_API_URL || "http://localhost:8000/api";
    window.open(`${baseUrl}/revenue/export-csv/`, "_blank");
  };

  const formatMoney = (val) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(val || 0);
  };

  const showingFrom = totalCount === 0 ? 0 : (page - 1) * 20 + 1;
  const showingTo = Math.min(totalCount, page * 20);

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
          onClick={handleOpenGenerateModal}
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
          amount={formatMoney(stats?.total_revenue)}
          badge={
            <span className="inline-flex items-center gap-1 text-emerald-600 text-xs font-bold">
              <TrendingUp className="w-3.5 h-3.5" />
              Live
            </span>
          }
          delay={0.06}
        />
        <MetricCard
          icon={Receipt}
          iconBg="bg-rose-50"
          iconColor="text-rose-500"
          title="Outstanding Invoices"
          amount={formatMoney(stats?.outstanding_amount)}
          badge={
            <span className="inline-flex items-center gap-1 text-rose-600 text-xs font-bold">
              <AlertCircle className="w-3.5 h-3.5" />
              {stats?.overdue_invoices || 0} overdue
            </span>
          }
          delay={0.12}
        />
        <MetricCard
          icon={Banknote}
          iconBg="bg-blue-50"
          iconColor="text-[#0052CC]"
          title="This Month Revenue"
          amount={formatMoney(stats?.this_month_revenue)}
          badge={
            <span className="inline-flex items-center gap-1 text-gray-400 text-xs font-semibold">
              <Clock className="w-3.5 h-3.5" />
              MTD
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
        <div className="flex flex-wrap items-center gap-3 px-5 py-4 border-b border-gray-100">
          {/* Search bar */}
          <div className="relative flex-1 min-w-[240px]">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={handleSearchChange}
              placeholder="Search guest name or invoice number..."
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0052CC]/20 focus:border-[#0052CC] transition-all shadow-sm"
            />
          </div>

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
                    onClick={() => handleStatusFilterChange(opt)}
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

          <button
            type="button"
            onClick={exportCSV}
            className="ml-auto inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[#0052CC] hover:text-[#0047b3] transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 text-gray-500">
              <Loader2 className="w-8 h-8 animate-spin text-[#0052CC] mb-2" />
              <p className="text-sm font-medium">Fetching invoices...</p>
            </div>
          ) : (
            <table className="w-full min-w-[760px]">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/60">
                  {["Invoice ID", "Guest Name", "Booking Ref", "Issue Date", "Due Date", "Total Amount", "Paid", "Status", "Actions"].map((h) => (
                    <th key={h} className="px-5 py-3 text-left">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
                        {h}
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {invoices.map((inv, i) => (
                  <tr
                    key={inv.id}
                    style={{
                      animation: `fade-slide-up 0.45s cubic-bezier(0.22,1,0.36,1) ${0.04 + i * 0.04}s both`,
                    }}
                    className="border-b border-gray-100 last:border-0 hover:bg-gray-50/60 transition-colors group cursor-pointer"
                    onClick={() => navigate(`/payment/${inv.id}`)}
                  >
                    {/* Invoice ID */}
                    <td className="px-5 py-4">
                      <span className="text-sm font-bold text-[#0052CC] group-hover:underline underline-offset-2 cursor-pointer tabular-nums">
                        {inv.invoice_number}
                      </span>
                    </td>

                    {/* Guest */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <GuestAvatar name={inv.guest_name} />
                        <div>
                          <p className="text-sm font-bold text-gray-900">{inv.guest_name}</p>
                        </div>
                      </div>
                    </td>

                    {/* Booking Reference */}
                    <td className="px-5 py-4">
                      <p className="text-sm font-semibold text-gray-700">{inv.booking_reference}</p>
                    </td>

                    {/* Issue Date */}
                    <td className="px-5 py-4">
                      <p className="text-sm text-gray-600 tabular-nums">{inv.issue_date}</p>
                    </td>

                    {/* Due Date */}
                    <td className="px-5 py-4">
                      <p className={`text-sm tabular-nums font-semibold ${inv.is_overdue ? "text-rose-600" : "text-gray-600"}`}>{inv.due_date}</p>
                    </td>

                    {/* Amount */}
                    <td className="px-5 py-4">
                      <p className="text-sm font-bold text-gray-900 tabular-nums">{formatMoney(inv.total_amount)}</p>
                    </td>

                    {/* Paid Amount */}
                    <td className="px-5 py-4">
                      <p className="text-sm text-emerald-600 font-semibold tabular-nums">{formatMoney(inv.paid_amount)}</p>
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

                {invoices.length === 0 && (
                  <tr>
                    <td colSpan={9} className="px-5 py-12 text-center text-gray-400 text-sm">
                      No invoices match the selected filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>

        {/* Pagination */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between px-5 py-4 border-t border-gray-100">
          <p className="text-sm text-gray-500">
            Showing{" "}
            <span className="font-semibold text-gray-800">{showingFrom}–{showingTo}</span> of{" "}
            <span className="font-semibold text-gray-800">{totalCount}</span> results
          </p>
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100 disabled:opacity-40"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPage(p)}
                className={`w-8 h-8 flex items-center justify-center rounded-lg text-sm font-semibold transition-colors ${
                  p === page
                    ? "bg-[#0052CC] text-white shadow-sm"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                {p}
              </button>
            ))}
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100 disabled:opacity-40"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* ── Generate Invoice Modal ─────────────────────────────────────── */}
      {showGenerateModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm"
            onClick={() => setShowGenerateModal(false)}
          />
          <div
            className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md z-10 overflow-hidden"
            style={{ animation: "fade-slide-up 0.2s cubic-bezier(0.22,1,0.36,1) both" }}
          >
            <div className="flex justify-between items-center px-6 py-4 border-b border-gray-100">
              <h3 className="text-lg font-bold text-gray-900">Generate Invoice</h3>
              <button
                type="button"
                onClick={() => setShowGenerateModal(false)}
                className="text-gray-400 hover:text-gray-600 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleGenerateInvoice} className="p-6 space-y-4">
              {generateError && (
                <div className="p-3 rounded-lg bg-rose-50 text-rose-700 text-xs font-semibold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  {generateError}
                </div>
              )}
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-2">Select Active Booking</label>
                <select
                  required
                  value={selectedBookingId}
                  onChange={(e) => setSelectedBookingId(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#0052CC]/25 focus:border-[#0052CC] transition-all"
                >
                  <option value="">-- Choose Booking --</option>
                  {bookings.map((b) => (
                    <option key={b.id} value={b.id}>
                      #{b.booking_reference} — {b.guest_name} ({b.room_number})
                    </option>
                  ))}
                </select>
                {bookings.length === 0 && (
                  <p className="text-xs text-amber-600 mt-2">All active bookings currently have invoices associated.</p>
                )}
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowGenerateModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={generating || !selectedBookingId}
                  className="px-4 py-2.5 rounded-xl bg-[#0052CC] text-white text-sm font-semibold hover:bg-[#0047b3] disabled:opacity-50 flex items-center gap-2"
                >
                  {generating && <Loader2 className="w-4 h-4 animate-spin" />}
                  Generate
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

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
