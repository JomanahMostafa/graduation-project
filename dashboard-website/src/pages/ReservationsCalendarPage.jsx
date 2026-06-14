import React, { useState, useRef, useEffect } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Calendar,
  List,
  BedDouble,
  LogIn,
  Star,
  AlertTriangle,
  X,
  Wrench,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { api } from "../utils/api";

/* ─── Animation helper ───────────────────────────────────────────────────── */
const fadeUp = (delay = 0) => ({
  animation: `fade-slide-up 0.5s cubic-bezier(0.22,1,0.36,1) ${delay}s both`,
});

const STATUS_CONFIG = {
  "checked-in": {
    bg: "#10b981", text: "#fff", label: "Checked-In",
    dotCls: "bg-emerald-500", hoverBg: "#059669",
    ringCls: "focus:ring-2 focus:ring-emerald-400",
  },
  confirmed: {
    bg: "#0052CC", text: "#fff", label: "Confirmed",
    dotCls: "bg-[#0052CC]", hoverBg: "#0047b3",
    ringCls: "focus:ring-2 focus:ring-blue-400",
  },
  completed: {
    bg: "#94a3b8", text: "#fff", label: "Completed",
    dotCls: "bg-slate-400", hoverBg: "#64748b",
    ringCls: "focus:ring-2 focus:ring-slate-300",
  },
  pending: {
    bg: "#9333ea", text: "#fff", label: "Pending",
    dotCls: "bg-purple-500", hoverBg: "#7e22ce",
    ringCls: "focus:ring-2 focus:ring-purple-400",
  },
  no_show: {
    bg: "#d97706", text: "#fff", label: "No Show",
    dotCls: "bg-amber-500", hoverBg: "#b45309",
    ringCls: "focus:ring-2 focus:ring-amber-400",
  },
  maintenance: {
    bg: "#d1d5db", text: "#374151", label: "Maintenance",
    dotCls: "bg-gray-400", hoverBg: "#9ca3af",
    ringCls: "focus:ring-2 focus:ring-gray-300",
  },
};

const CELL_W = 44; // px per day column
const ROOM_COL_W = 220; // px for room info column

/* ─── Booking Detail Modal ───────────────────────────────────────────────── */
function BookingModal({ booking, onClose }) {
  const cfg = STATUS_CONFIG[booking.status] || { bg: "#cbd5e1", text: "#1e293b", label: booking.status };
  const isMaint = booking.status === "maintenance";

  useEffect(() => {
    const h = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", h);
    return () => document.removeEventListener("keydown", h);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <button
        type="button"
        className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm border-0 appearance-none cursor-default"
        onClick={onClose}
        aria-label="Close"
      />
      <div
        className="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden z-10"
        style={{ animation: "fade-slide-up 0.25s cubic-bezier(0.22,1,0.36,1) both" }}
      >
        <div style={{ background: cfg.bg }} className="px-5 py-4 flex items-start justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest opacity-80" style={{ color: cfg.text }}>
              {cfg.label}
            </p>
            <h3 className="text-lg font-bold mt-0.5" style={{ color: cfg.text }}>
              {isMaint ? "Maintenance Block" : booking.guest}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg opacity-70 hover:opacity-100 transition-opacity"
            style={{ color: cfg.text }}
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-3">
          {[
            { label: "Reference", value: booking.ref },
            { label: "Check-In", value: booking.checkIn },
            { label: "Check-Out", value: booking.checkOut },
            !isMaint ? { label: "Amount", value: booking.amount } : null,
          ]
            .filter(Boolean)
            .map(({ label, value }) => (
              <div key={label} className="flex items-center justify-between">
                <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide">{label}</span>
                <span className="text-sm font-semibold text-gray-900">{value}</span>
              </div>
            ))}
        </div>

        <div className="px-5 pb-5 flex gap-2">
          {booking.detailId && (
            <a
              href={`/reservations/${booking.detailId}`}
              className="flex-1 py-2.5 rounded-xl bg-[#0052CC] hover:bg-[#0047b3] text-white font-semibold text-sm transition-colors text-center block"
            >
              View Reservation Detail
            </a>
          )}
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 font-semibold text-sm transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─── New Booking Modal ──────────────────────────────────────────────────── */
function NewBookingModal({ roomId, day, month, year, rooms, onClose }) {
  const navigate = useNavigate();
  const room = rooms.find((r) => r.id === roomId);

  useEffect(() => {
    const h = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", h);
    return () => document.removeEventListener("keydown", h);
  }, [onClose]);

  const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <button
        type="button"
        className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm border-0 appearance-none cursor-default"
        onClick={onClose}
        aria-label="Close"
      />
      <div
        className="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden z-10"
        style={{ animation: "fade-slide-up 0.25s cubic-bezier(0.22,1,0.36,1) both" }}
      >
        <div className="bg-[#0052CC] px-5 py-4 flex items-start justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-blue-200">New Reservation</p>
            <h3 className="text-lg font-bold text-white mt-0.5">
              Room {room?.number} · {room?.type}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-white opacity-70 hover:opacity-100 transition-opacity"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-5">
          <p className="text-sm text-gray-600">
            Create a new reservation starting{" "}
            <span className="font-semibold text-gray-900">
              {new Date(dateStr + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
            </span>.
          </p>
        </div>
        <div className="px-5 pb-5 flex gap-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 font-semibold text-sm transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              navigate("/reservations/new", {
                state: {
                  preSelectedRoomId: room?.id,
                  preSelectedCheckIn: dateStr,
                }
              });
            }}
            className="flex-1 py-2.5 rounded-xl bg-[#0052CC] hover:bg-[#0047b3] text-white font-semibold text-sm transition-colors"
          >
            Create Booking
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─── Booking Bar (absolutely positioned inside timeline) ────────────────── */
function BookingBar({ booking, totalDays, onSelect }) {
  const cfg = STATUS_CONFIG[booking.status] || { bg: "#cbd5e1", text: "#1e293b", hoverBg: "#94a3b8" };
  const navigate = useNavigate();
  const [hovered, setHovered] = useState(false);
  const isMaint = booking.status === "maintenance";

  const handleClick = () => {
    if (booking.detailId) {
      navigate(`/reservations/${booking.detailId}`);
    } else {
      onSelect();
    }
  };

  const leftPct = ((booking.startDay - 1) / totalDays) * 100;
  const widthPct = ((booking.endDay - booking.startDay + 1) / totalDays) * 100;

  return (
    <div
      className="absolute top-1/2 -translate-y-1/2 px-0.5"
      style={{ left: `${leftPct}%`, width: `${widthPct}%`, zIndex: hovered ? 10 : 2 }}
    >
      {/* Tooltip */}
      {hovered && (
        <div
          className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-20 pointer-events-none"
          style={{ animation: "fade-slide-up 0.12s ease both" }}
        >
          <div className="bg-gray-900 text-white text-xs rounded-lg px-3 py-2 whitespace-nowrap shadow-xl">
            <p className="font-bold">{isMaint ? "Maintenance" : booking.guest}</p>
            <p className="text-gray-300 mt-0.5">{booking.checkIn} → {booking.checkOut}</p>
            {!isMaint && <p className="text-gray-300">{booking.amount}</p>}
            <div
              className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0"
              style={{ borderLeft: "5px solid transparent", borderRight: "5px solid transparent", borderTop: "5px solid #111827" }}
            />
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={handleClick}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        className="w-full h-9 rounded-lg flex items-center gap-2 px-2.5 shadow-sm transition-all duration-200 active:scale-[0.98] truncate"
        style={{
          background: hovered ? cfg.hoverBg : cfg.bg,
          color: cfg.text,
          outline: hovered ? `2px solid ${cfg.bg}` : "none",
          outlineOffset: "1px",
        }}
        aria-label={`Booking: ${booking.guest}`}
      >
        {isMaint ? (
          <>
            <Wrench className="w-3.5 h-3.5 shrink-0 opacity-80" />
            <span className="text-xs font-semibold truncate opacity-90">Maintenance</span>
          </>
        ) : (
          <>
            <div
              className="w-5 h-5 rounded-full flex items-center justify-center shrink-0 text-gray-900 bg-white/40"
              style={{ color: cfg.text }}
            >
              <span className="text-[9px] font-bold">{booking.initials}</span>
            </div>
            <span className="text-xs font-semibold truncate">{booking.guest}</span>
          </>
        )}
      </button>
    </div>
  );
}

/* ─── Stat Card ──────────────────────────────────────────────────────────── */
function StatCard({ icon: Icon, label, value, iconBg, iconColor, delay }) {
  return (
    <div
      style={fadeUp(delay)}
      className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 flex items-center gap-4 hover:shadow-md transition-all duration-300"
    >
      <div className={`w-12 h-12 rounded-xl ${iconBg} flex items-center justify-center shrink-0`}>
        <Icon className={`w-6 h-6 ${iconColor}`} />
      </div>
      <div>
        <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400">{label}</p>
        <p className="text-2xl font-bold text-gray-900 mt-0.5 tabular-nums">{value}</p>
      </div>
    </div>
  );
}

/* ─── Main Page ──────────────────────────────────────────────────────────── */
export default function ReservationsCalendarPage() {
  const navigate = useNavigate();
  
  // Year/Month states initialized to actual current month
  const [currentMonth, setCurrentMonth] = useState(new Date());

  // Dynamic lists from backend
  const [rooms, setRooms] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedBooking, setSelectedBooking] = useState(null);
  const [newBooking, setNewBooking] = useState(null);

  const [stats, setStats] = useState({
    occupancyRate: "0%",
    arrivalsToday: 0,
    vipGuests: 0,
    maintenanceAlerts: 0,
  });

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthLabel = currentMonth.toLocaleDateString("en-US", { month: "long", year: "numeric" });

  const getDayInfo = (day) => {
    const d = new Date(year, month, day);
    return {
      weekday: d.toLocaleDateString("en-US", { weekday: "short" }).slice(0, 3).toUpperCase(),
      day,
    };
  };

  const prevMonth = () => setCurrentMonth((d) => new Date(d.getFullYear(), d.getMonth() - 1, 1));
  const nextMonth = () => setCurrentMonth((d) => new Date(d.getFullYear(), d.getMonth() + 1, 1));
  const goToday  = () => setCurrentMonth(new Date());

  // Determine current day if calendar matches current calendar year/month
  const today = new Date();
  const todayDay =
    currentMonth.getMonth() === today.getMonth() &&
    currentMonth.getFullYear() === today.getFullYear()
      ? today.getDate()
      : -1;

  const timelineW = daysInMonth * CELL_W;

  const fetchData = async () => {
    setLoading(true);
    setError("");
    try {
      // Load all rooms (up to page size limit)
      const roomsData = await api.get("rooms/?page_size=100");
      setRooms(roomsData.results || []);

      // Load bookings for current month range (buffered to capture overlapping bookings)
      const startOfMonth = new Date(year, month, 1);
      const endOfMonth = new Date(year, month + 1, 0);

      // Buffer 31 days prior to startOfMonth
      const bufferStart = new Date(startOfMonth.getTime());
      bufferStart.setDate(bufferStart.getDate() - 31);

      const fromStr = bufferStart.toISOString().split("T")[0];
      const toStr = endOfMonth.toISOString().split("T")[0];

      const bookingsData = await api.get(
        `bookings/?page_size=100&check_in_from=${fromStr}&check_in_to=${toStr}`
      );
      setBookings(bookingsData.results || []);

      // Load statistics from statistics endpoints
      const roomStats = await api.get("rooms/stats/");
      const dashboardStats = await api.get("dashboard/");

      setStats({
        occupancyRate: `${roomStats.occupancy_rate || 0}%`,
        arrivalsToday: dashboardStats.guests?.todays_checkins || 0,
        vipGuests: dashboardStats.guests?.upcoming_arrivals || 0,
        maintenanceAlerts: roomStats.maintenance_rooms || 0,
      });

    } catch (err) {
      console.error("Failed to load calendar data:", err);
      setError(err.message || "Could not retrieve occupancy database from backend.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [currentMonth]);

  return (
    <div className="space-y-6">
      {/* ── Page Header ─────────────────────────────────────────────────── */}
      <div
        style={fadeUp(0)}
        className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between"
      >
        <div>
          <p className="text-xs text-gray-400 font-semibold tracking-wide mb-1">
            Management &rsaquo; <span className="text-[#0052CC]">Occupancy Chart</span>
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 tracking-tight">
            {monthLabel}
          </h1>
          <p className="text-gray-500 text-sm mt-1.5 leading-relaxed">
            Manage room occupancy and upcoming guest stays.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          {/* View toggle */}
          <div className="flex rounded-xl border border-gray-200 bg-white overflow-hidden shadow-sm">
            <button
              type="button"
              onClick={() => navigate("/reservations")}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-gray-500 hover:text-gray-700 transition-colors"
            >
              <List className="w-4 h-4" />
              List
            </button>
            <button
              type="button"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium bg-[#0052CC] text-white"
              aria-current="true"
            >
              <Calendar className="w-4 h-4" />
              Calendar
            </button>
          </div>

          {/* Month navigation */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={prevMonth}
              className="w-9 h-9 flex items-center justify-center rounded-xl border border-gray-200 bg-white hover:bg-gray-50 transition-colors shadow-sm"
              aria-label="Previous month"
            >
              <ChevronLeft className="w-4 h-4 text-gray-600" />
            </button>
            <button
              type="button"
              onClick={nextMonth}
              className="w-9 h-9 flex items-center justify-center rounded-xl border border-gray-200 bg-white hover:bg-gray-50 transition-colors shadow-sm"
              aria-label="Next month"
            >
              <ChevronRight className="w-4 h-4 text-gray-600" />
            </button>
            <button
              type="button"
              onClick={goToday}
              className="px-4 h-9 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-sm font-semibold text-gray-700 transition-colors shadow-sm"
            >
              Today
            </button>
          </div>
        </div>
      </div>

      {/* ── Legend ──────────────────────────────────────────────────────── */}
      <div style={fadeUp(0.06)} className="flex flex-wrap items-center gap-5">
        {Object.entries(STATUS_CONFIG).map(([key, cfg]) => (
          <div key={key} className="flex items-center gap-1.5">
            <span className={`w-2.5 h-2.5 rounded-full ${cfg.dotCls}`} />
            <span className="text-xs font-semibold text-gray-600">{cfg.label}</span>
          </div>
        ))}
      </div>

      {/* ── Loader / Error / Grid Calendar ──────────────────────────────── */}
      {loading ? (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-20 flex flex-col items-center justify-center">
          <Loader2 className="w-10 h-10 text-[#0052CC] animate-spin" />
          <p className="text-sm text-gray-400 mt-2">Loading calendar grid...</p>
        </div>
      ) : error ? (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-16 flex flex-col items-center justify-center">
          <AlertCircle className="w-10 h-10 text-rose-500" />
          <h3 className="text-base font-bold text-gray-900 mt-3">Error Loading Calendar</h3>
          <p className="text-sm text-gray-500 mt-1 max-w-sm text-center">{error}</p>
          <button
            onClick={fetchData}
            className="mt-4 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold rounded-xl"
          >
            Retry
          </button>
        </div>
      ) : rooms.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-20 flex flex-col items-center justify-center text-center">
          <BedDouble className="w-12 h-12 text-gray-300" />
          <h3 className="text-base font-bold text-gray-900 mt-3">No Rooms Configured</h3>
          <p className="text-sm text-gray-400 mt-1 max-w-xs">
            Configure rooms in the Room Inventory page first to display occupancy blocks.
          </p>
        </div>
      ) : (
        <div
          style={fadeUp(0.1)}
          className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden"
        >
          <div className="overflow-x-auto">
            <div style={{ minWidth: ROOM_COL_W + timelineW + "px" }}>
              {/* Header row */}
              <div className="flex border-b border-gray-100 bg-gray-50/80 sticky top-0 z-10">
                <div
                  className="shrink-0 flex items-center px-5 py-3 border-r border-gray-100 bg-gray-50"
                  style={{ width: ROOM_COL_W }}
                >
                  <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
                    Room Details
                  </span>
                </div>

                <div className="flex">
                  {Array.from({ length: daysInMonth }, (_, i) => {
                    const { weekday, day } = getDayInfo(i + 1);
                    const isToday = day === todayDay;
                    return (
                      <div
                        key={day}
                        className={`flex flex-col items-center justify-center py-3 border-l border-gray-100 ${isToday ? "bg-blue-50" : ""}`}
                        style={{ width: CELL_W }}
                      >
                        <span
                          className={`text-[9px] font-bold uppercase tracking-wide ${isToday ? "text-[#0052CC]" : "text-gray-400"}`}
                        >
                          {weekday}
                        </span>
                        {isToday ? (
                          <span className="mt-0.5 w-6 h-6 rounded-full bg-[#0052CC] text-white flex items-center justify-center text-sm font-bold leading-none">
                            {day}
                          </span>
                        ) : (
                          <span className="mt-0.5 text-sm font-bold text-gray-700">{day}</span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Room rows */}
              {rooms.map((room, roomIdx) => {
                // Filter and compute relative startDay/endDay for active month
                const roomBookings = bookings
                  .filter((b) => b.room_details?.id === room.id && b.status !== "cancelled")
                  .map((b) => {
                    const bookingStart = new Date(b.check_in + "T00:00:00");
                    const bookingEnd = new Date(b.check_out + "T00:00:00");
                    const calendarStart = new Date(year, month, 1);
                    const calendarEnd = new Date(year, month, daysInMonth);

                    if (bookingStart > calendarEnd || bookingEnd < calendarStart) {
                      return null;
                    }

                    const startDay = bookingStart < calendarStart ? 1 : bookingStart.getDate();
                    const endDay = bookingEnd > calendarEnd ? daysInMonth : bookingEnd.getDate();

                    let statusKey = b.status;
                    if (b.status === "checked_out") {
                      statusKey = "completed";
                    } else if (b.status === "checked_in") {
                      statusKey = "checked-in";
                    }

                    return {
                      id: b.id,
                      roomId: room.id,
                      guest: b.guest_name || "Guest",
                      initials: (b.guest_name || "G").split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2),
                      status: statusKey,
                      startDay,
                      endDay,
                      amount: `$${parseFloat(b.total_price || 0).toFixed(2)}`,
                      ref: b.booking_reference,
                      checkIn: b.check_in,
                      checkOut: b.check_out,
                      detailId: b.id,
                    };
                  })
                  .filter(Boolean);

                return (
                  <div
                    key={room.id}
                    className="flex border-b border-gray-100 last:border-0 hover:bg-gray-50/30 transition-colors group"
                    style={{
                      minHeight: 72,
                      animation: `fade-slide-up 0.5s cubic-bezier(0.22,1,0.36,1) ${0.12 + roomIdx * 0.05}s both`,
                    }}
                  >
                    <div
                      className="shrink-0 px-5 flex flex-col justify-center border-r border-gray-100 bg-white"
                      style={{ width: ROOM_COL_W, minHeight: 72 }}
                    >
                      <p className="text-sm font-bold text-gray-900">Room {room.number}</p>
                      <p className="text-xs text-gray-400 mt-0.5 uppercase font-medium">{room.type}</p>
                    </div>

                    <div className="relative flex-1" style={{ width: timelineW, minHeight: 72 }}>
                      {/* Background cells */}
                      <div className="absolute inset-0 flex">
                        {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
                          const isToday = day === todayDay;
                          const covered = roomBookings.some(
                            (b) => day >= b.startDay && day <= b.endDay
                          );
                          return (
                            <div
                              key={day}
                              className={`h-full border-l border-gray-100 ${isToday ? "bg-blue-50/30" : ""} ${
                                !covered ? "cursor-pointer hover:bg-[#0052CC]/5 transition-colors" : ""
                              }`}
                              style={{ width: CELL_W }}
                              onClick={() => !covered && setNewBooking({ roomId: room.id, day })}
                              title={!covered ? `Add booking — Room ${room.number}, Oct ${day}` : undefined}
                            />
                          );
                        })}
                      </div>

                      {/* Booking bars */}
                      {roomBookings.map((booking) => (
                        <BookingBar
                          key={booking.id}
                          booking={booking}
                          totalDays={daysInMonth}
                          onSelect={() => setSelectedBooking(booking)}
                        />
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ── Stat Cards ───────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={BedDouble}
          label="Occupancy Rate"
          value={stats.occupancyRate}
          iconBg="bg-blue-50"
          iconColor="text-[#0052CC]"
          delay={0.28}
        />
        <StatCard
          icon={LogIn}
          label="Arrivals Today"
          value={stats.arrivalsToday}
          iconBg="bg-emerald-50"
          iconColor="text-emerald-600"
          delay={0.34}
        />
        <StatCard
          icon={Star}
          label="VIP Guests"
          value={stats.vipGuests}
          iconBg="bg-violet-50"
          iconColor="text-violet-600"
          delay={0.40}
        />
        <StatCard
          icon={AlertTriangle}
          label="Maint. Alerts"
          value={stats.maintenanceAlerts}
          iconBg="bg-rose-50"
          iconColor="text-rose-500"
          delay={0.46}
        />
      </div>

      {/* ── Modals ───────────────────────────────────────────────────────── */}
      {selectedBooking && (
        <BookingModal
          booking={selectedBooking}
          onClose={() => setSelectedBooking(null)}
        />
      )}
      {newBooking && (
        <NewBookingModal
          roomId={newBooking.roomId}
          day={newBooking.day}
          month={month}
          year={year}
          rooms={rooms}
          onClose={() => setNewBooking(null)}
        />
      )}
    </div>
  );
}

