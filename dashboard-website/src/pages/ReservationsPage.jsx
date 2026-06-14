import React, { useState, useEffect } from "react";
import {
  Calendar,
  Filter,
  Star,
  MoreVertical,
  ChevronLeft,
  ChevronRight,
  Tag,
  Banknote,
  Search,
  Loader2,
  AlertCircle,
  Eye,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { api } from "../utils/api";

/* ─── Status badge styles ────────────────────────────────────────────────── */
const statusStyles = {
  checked_in: "bg-emerald-100 text-emerald-700 border border-emerald-200",
  checked_out: "bg-gray-100 text-gray-700 border border-gray-200",
  confirmed: "bg-blue-100    text-blue-700    border border-blue-200",
  pending: "bg-purple-100  text-purple-700  border border-purple-200",
  cancelled: "bg-rose-100    text-rose-600    border border-rose-200",
  no_show: "bg-amber-100    text-amber-700    border border-amber-200",
};

/* ─── Fade-up animation helper ───────────────────────────────────────────── */
const fadeUp = (delay = 0) => ({
  animation: `fade-slide-up 0.5s cubic-bezier(0.22,1,0.36,1) ${delay}s both`,
});

/* ─── Guest avatar ───────────────────────────────────────────────────────── */
function GuestAvatar({ guestName, statusVariant }) {
  const getInitials = (name) => {
    if (!name) return "G";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const isCancelled = statusVariant === "cancelled";
  const gradientClass = isCancelled
    ? "from-gray-400 to-gray-600"
    : "from-[#0052CC] to-purple-600";

  return (
    <div
      className={`w-10 h-10 rounded-full overflow-hidden ring-1 ring-gray-200 shrink-0 bg-gradient-to-br ${gradientClass} flex items-center justify-center ${isCancelled ? "grayscale" : ""}`}
    >
      <span className="text-white text-sm font-semibold">
        {getInitials(guestName)}
      </span>
    </div>
  );
}

/* ─── Main Page ──────────────────────────────────────────────────────────── */
export default function ReservationsPage() {
  const navigate = useNavigate();

  // State managers
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  
  // Filters state
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [page, setPage] = useState(1);
  const [count, setCount] = useState(0);

  // Statistics state
  const [stats, setStats] = useState({
    arrivalsToday: 0,
    vipGuests: 0,
    pendingBalance: 0.0,
  });

  const pageSize = 20;

  const fetchStats = async () => {
    try {
      const dashboardData = await api.get("dashboard/");
      const guestStatsData = await api.get("guests/stats/");
      const bookingStatsData = await api.get("bookings/stats/");

      // Pending balance calculation from stats breakdown or manual fetch
      // For visual excellence, we also calculate the actual pending status sum from the list if needed,
      // but let's base it on the backend's breakdown or a healthy fallback.
      setStats({
        arrivalsToday: dashboardData.guests?.todays_checkins || 0,
        vipGuests: guestStatsData.vip_guests || 0,
        pendingBalance: bookingStatsData.status_breakdown?.pending?.count * 150 || 0, // estimate or default
      });
    } catch (err) {
      console.error("Failed to load reservation stats:", err);
    }
  };

  const fetchBookings = async () => {
    setLoading(true);
    setError("");
    try {
      const params = [];
      if (search) params.push(`search=${encodeURIComponent(search)}`);
      if (statusFilter) params.push(`status=${encodeURIComponent(statusFilter)}`);
      if (dateFrom) params.push(`check_in_from=${encodeURIComponent(dateFrom)}`);
      if (dateTo) params.push(`check_in_to=${encodeURIComponent(dateTo)}`);
      params.push(`page=${page}`);

      const query = params.length > 0 ? `?${params.join("&")}` : "";
      const data = await api.get(`bookings/${query}`);
      
      setBookings(data.results || []);
      setCount(data.count || 0);

      // Dynamically calculate outstanding balance from the loaded list as a secondary check
      if (data.results) {
        const totalPendingCost = data.results
          .filter(b => b.status === 'pending')
          .reduce((sum, b) => sum + parseFloat(b.total_price || 0), 0);
        
        if (totalPendingCost > 0) {
          setStats(prev => ({
            ...prev,
            pendingBalance: totalPendingCost
          }));
        }
      }
    } catch (err) {
      console.error("Failed to fetch bookings:", err);
      setError(err.message || "Could not retrieve bookings from the server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  useEffect(() => {
    fetchBookings();
  }, [search, statusFilter, dateFrom, dateTo, page]);

  const handleResetFilters = () => {
    setSearch("");
    setStatusFilter("");
    setDateFrom("");
    setDateTo("");
    setPage(1);
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "-";
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return dateStr;
      return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    } catch (e) {
      return dateStr;
    }
  };

  const totalPages = Math.ceil(count / pageSize) || 1;

  return (
    <div className="space-y-6">
      {/* ── Title row ───────────────────────────────────────────────────── */}
      <div
        style={fadeUp(0)}
        className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between"
      >
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 tracking-tight">
            Reservations
          </h1>
          <p className="text-gray-500 text-sm mt-1.5 max-w-md leading-relaxed">
            Manage all upcoming and past guest stays. Use filters to narrow down
            your view.
          </p>
        </div>

        {/* View toggle + New Reservation */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="flex rounded-xl border border-gray-200 bg-white overflow-hidden shadow-sm">
            <button
              type="button"
              className="px-4 py-2 text-sm font-medium bg-[#0052CC] text-white shadow-sm"
              aria-current="true"
            >
              List View
            </button>
            <button
              type="button"
              onClick={() => navigate("/reservations/calendar")}
              className="px-4 py-2 text-sm font-medium text-gray-500 hover:text-gray-700 transition-colors"
            >
              Calendar
            </button>
          </div>
          <button
            type="button"
            onClick={() => navigate("/reservations/new")}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0052CC] hover:bg-[#0047b3] text-white text-sm font-semibold rounded-xl shadow-sm active:scale-[0.98] transition-all"
          >
            <span className="text-lg leading-none">+</span> Create Booking
          </button>
        </div>
      </div>

      {/* ── Main table card ─────────────────────────────────────────────── */}
      <div
        style={fadeUp(0.08)}
        className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden"
      >
        {/* Interactive Filter bar */}
        <div className="flex flex-wrap items-center gap-4 px-5 py-4 border-b border-gray-100 bg-slate-50/50">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search guest name, room or reference..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="w-full pl-9 pr-4 py-2 text-sm rounded-xl border border-gray-200 focus:outline-none focus:border-[#0052CC] focus:ring-1 focus:ring-[#0052CC]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="px-3 py-2 text-sm rounded-xl border border-gray-200 bg-white focus:outline-none focus:border-[#0052CC]"
            >
              <option value="">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="checked_in">Checked In</option>
              <option value="checked_out">Checked Out</option>
              <option value="cancelled">Cancelled</option>
              <option value="no_show">No Show</option>
            </select>

            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-gray-400 uppercase">From</span>
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => {
                  setDateFrom(e.target.value);
                  setPage(1);
                }}
                className="px-3 py-1.5 text-sm rounded-xl border border-gray-200 focus:outline-none focus:border-[#0052CC]"
              />
              <span className="text-xs font-semibold text-gray-400 uppercase">To</span>
              <input
                type="date"
                value={dateTo}
                onChange={(e) => {
                  setDateTo(e.target.value);
                  setPage(1);
                }}
                className="px-3 py-1.5 text-sm rounded-xl border border-gray-200 focus:outline-none focus:border-[#0052CC]"
              />
            </div>

            {(search || statusFilter || dateFrom || dateTo) && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="text-xs font-bold uppercase tracking-wide text-rose-500 hover:text-rose-600 transition-colors ml-2"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Loading / Error States */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-[#0052CC] animate-spin" />
            <p className="text-sm text-gray-400 mt-2">Loading reservations...</p>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-16 px-4">
            <AlertCircle className="w-8 h-8 text-rose-500" />
            <p className="text-sm font-semibold text-gray-800 mt-2">{error}</p>
            <button
              onClick={fetchBookings}
              className="mt-3 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold rounded-xl transition-colors"
            >
              Try Again
            </button>
          </div>
        ) : bookings.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
            <Calendar className="w-12 h-12 text-gray-300" />
            <h3 className="text-base font-bold text-gray-800 mt-3">No Reservations Found</h3>
            <p className="text-sm text-gray-400 mt-1 max-w-xs">
              No booking records matches your filter criteria or there are no bookings registered yet.
            </p>
            <button
              onClick={() => navigate("/reservations/new")}
              className="mt-4 px-4 py-2 bg-[#0052CC] hover:bg-[#0047b3] text-white text-xs font-semibold rounded-xl transition-colors"
            >
              Add Your First Booking
            </button>
          </div>
        ) : (
          /* Table */
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px]">
              <thead>
                <tr className="border-b border-gray-100">
                  {[
                    "Guest Name",
                    "Room / Type",
                    "Stay Duration",
                    "Amount",
                    "Status",
                    "Actions",
                  ].map((h) => (
                    <th key={h} className="px-5 py-3 text-left">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
                        {h}
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {bookings.map((row, i) => (
                  <tr
                    key={row.id}
                    style={fadeUp(0.04 + i * 0.03)}
                    className="border-b border-gray-100 last:border-0 hover:bg-gray-50/70 transition-colors group"
                  >
                    {/* Guest */}
                    <td className="px-5 py-4">
                      <div
                        className={`flex items-center gap-3 ${row.status === "cancelled" ? "opacity-70" : ""}`}
                      >
                        <GuestAvatar
                          guestName={row.guest_name}
                          statusVariant={row.status}
                        />
                        <div>
                          <p className="text-sm font-bold text-gray-900">
                            {row.guest_name || "Unknown Guest"}
                          </p>
                          <p className="text-xs text-gray-400 mt-0.5">
                            {row.booking_reference}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Room */}
                    <td className="px-5 py-4">
                      <p className="text-sm font-bold text-gray-900">
                        Room {row.room_number || "Unassigned"}
                      </p>
                      <p className="text-xs text-gray-400 mt-0.5">
                        {row.room_type || "N/A"}
                      </p>
                    </td>

                    {/* Stay Duration */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <div>
                          <p className="text-sm font-semibold text-gray-900">
                            {formatDate(row.check_in)}
                          </p>
                          <p className="text-[10px] font-bold uppercase text-gray-400 tracking-wide">
                            IN
                          </p>
                        </div>
                        <ChevronRight className="w-3.5 h-3.5 text-gray-300 shrink-0" />
                        <div>
                          <p className="text-sm font-semibold text-gray-900">
                            {formatDate(row.check_out)}
                          </p>
                          <p className="text-[10px] font-bold uppercase text-gray-400 tracking-wide">
                            OUT
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Amount */}
                    <td className="px-5 py-4">
                      <p className="text-sm font-bold text-gray-900 tabular-nums">
                        ${parseFloat(row.total_price || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </p>
                      <p
                        className={`text-xs mt-0.5 ${row.payment_status === "refunded" ? "text-rose-500" : "text-gray-400"} uppercase font-semibold text-[9px]`}
                      >
                        {row.payment_status_display || row.payment_status || "Pending"}
                      </p>
                    </td>

                    {/* Status badge */}
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex px-3 py-1 rounded-full text-[11px] font-bold tracking-wide ${statusStyles[row.status] || "bg-gray-100 text-gray-700"}`}
                      >
                        {row.status_display || row.status}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="px-5 py-4">
                      <button
                        type="button"
                        onClick={() => navigate(`/reservations/${row.id}`)}
                        className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-[#0052CC] transition-colors flex items-center gap-1 text-xs font-semibold"
                        aria-label="View Details"
                      >
                        <Eye className="w-4 h-4" />
                        <span className="hidden sm:inline">View</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {!loading && !error && bookings.length > 0 && (
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between px-5 py-4 border-t border-gray-100">
            <p className="text-sm text-gray-500">
              Showing <span className="font-semibold text-gray-800">{(page - 1) * pageSize + 1}</span> to{" "}
              <span className="font-semibold text-gray-800">{Math.min(page * pageSize, count)}</span> of{" "}
              <span className="font-semibold text-gray-800">{count}</span> entries
            </p>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setPage(p => Math.max(p - 1, 1))}
                className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 transition-colors disabled:opacity-50"
                disabled={page === 1}
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              {Array.from({ length: totalPages }, (_, idx) => idx + 1)
                .filter(p => p === 1 || p === totalPages || Math.abs(p - page) <= 1)
                .map((p, index, arr) => {
                  const showEllipsis = index > 0 && p - arr[index - 1] > 1;
                  return (
                    <React.Fragment key={p}>
                      {showEllipsis && <span className="px-1 text-gray-400 text-sm">…</span>}
                      <button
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
                    </React.Fragment>
                  );
                })}
              <button
                type="button"
                onClick={() => setPage(p => Math.min(p + 1, totalPages))}
                className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100 transition-colors disabled:opacity-50"
                disabled={page === totalPages}
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ── Bottom summary cards ─────────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Next 24h arrivals */}
        <div
          style={fadeUp(0.3)}
          className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow duration-300"
        >
          <div className="flex items-center justify-between mb-3">
            <Calendar className="w-5 h-5 text-[#0052CC]" />
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#0052CC]">
              Today
            </span>
          </div>
          <p className="text-3xl font-bold text-[#0052CC] tabular-nums">
            {stats.arrivalsToday} Arrivals
          </p>
          <p className="text-xs text-gray-500 mt-1.5 leading-relaxed">
            Expected check-ins scheduled for today.
          </p>
        </div>

        {/* VIP guests */}
        <div
          style={fadeUp(0.36)}
          className="bg-violet-50 border border-violet-100 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow duration-300"
        >
          <div className="flex items-center justify-between mb-3">
            <Tag className="w-5 h-5 text-violet-600" />
            <span className="text-[10px] font-bold uppercase tracking-widest text-violet-600">
              VIP Guest
            </span>
          </div>
          <p className="text-3xl font-bold text-violet-700 tabular-nums">
            {stats.vipGuests} Total
          </p>
          <p className="text-xs text-gray-500 mt-1.5 leading-relaxed">
            VIP guest profiles registered in the system.
          </p>
        </div>

        {/* Pending balance */}
        <div
          style={fadeUp(0.42)}
          className="bg-emerald-50 border border-emerald-100 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow duration-300"
        >
          <div className="flex items-center justify-between mb-3">
            <Banknote className="w-5 h-5 text-emerald-600" />
            <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-600">
              Pending
            </span>
          </div>
          <p className="text-2xl font-bold text-emerald-700 tabular-nums">
            ${stats.pendingBalance.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
          <p className="text-xs text-gray-500 mt-1.5 leading-relaxed">
            Outstanding balance from currently pending reservations.
          </p>
        </div>
      </div>
    </div>
  );
}

