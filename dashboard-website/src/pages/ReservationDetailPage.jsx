import React, { useState, useEffect } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Printer,
  Pencil,
  LogIn,
  CheckCircle2,
  BedDouble,
  Eye,
  CreditCard,
  Droplets,
  ArrowUp,
  Utensils,
  Plus,
  Clock,
  Mail,
  ShieldAlert,
  XCircle,
  RefreshCw,
  History,
  Star,
  AlertTriangle,
  Loader2,
  AlertCircle,
  DollarSign,
} from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { api } from "../utils/api";

/* ─── Animation helper ────────────────────────────────────────────────────── */
const fadeUp = (delay = 0) => ({
  animation: `fade-slide-up 0.5s cubic-bezier(0.22,1,0.36,1) ${delay}s both`,
});

/* ─── Guest Avatar ────────────────────────────────────────────────────────── */
function GuestAvatar({ name, initials, size = "lg" }) {
  const sizeClass = size === "lg" ? "w-20 h-20 text-2xl" : "w-10 h-10 text-sm";
  return (
    <div
      className={`${sizeClass} rounded-2xl bg-gradient-to-br from-[#0052CC] to-purple-600 flex items-center justify-center text-white font-bold shadow-md shrink-0`}
    >
      {initials}
    </div>
  );
}

/* ─── Section label ───────────────────────────────────────────────────────── */
function SectionLabel({ children }) {
  return (
    <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-1">
      {children}
    </p>
  );
}

/* ─── Info block ──────────────────────────────────────────────────────────── */
function InfoBlock({ label, value, sub, className = "" }) {
  return (
    <div className={className}>
      <SectionLabel>{label}</SectionLabel>
      <p className="text-base font-bold text-gray-900 leading-snug">{value}</p>
      {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
    </div>
  );
}

/* ─── Cancel Confirmation Modal ───────────────────────────────────────────── */
function CancelModal({ onClose, onConfirm, actionLoading }) {
  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
      <button
        type="button"
        className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm border-0 appearance-none cursor-default"
        onClick={onClose}
        aria-label="Close"
      />
      <div
        className="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm z-10 overflow-hidden"
        style={{ animation: "fade-slide-up 0.2s cubic-bezier(0.22,1,0.36,1) both" }}
      >
        <div className="bg-rose-50 border-b border-rose-100 px-6 py-5 flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-rose-100 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5 text-rose-600" />
          </div>
          <div>
            <h3 className="text-base font-bold text-gray-900">Cancel Reservation?</h3>
            <p className="text-sm text-gray-500 mt-0.5">This action cannot be undone.</p>
          </div>
        </div>
        <div className="p-6">
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 mb-5 flex items-start gap-2">
            <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <p className="text-xs text-amber-800 font-medium leading-relaxed">
              Cancellation releases the room allotment and updates stay logs immediately.
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={actionLoading}
              className="flex-1 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 font-semibold text-sm transition-colors"
            >
              Keep Reservation
            </button>
            <button
              type="button"
              onClick={onConfirm}
              disabled={actionLoading}
              className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold text-sm transition-colors flex items-center justify-center gap-1.5"
            >
              {actionLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              Cancel Anyway
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

const statusBadges = {
  pending: { label: "Pending", cls: "bg-purple-50 border-purple-200 text-purple-700" },
  confirmed: { label: "Confirmed", cls: "bg-blue-50 border-blue-200 text-blue-700" },
  checked_in: { label: "Checked In", cls: "bg-emerald-50 border-emerald-200 text-emerald-700" },
  checked_out: { label: "Checked Out", cls: "bg-gray-50 border-gray-200 text-gray-600" },
  cancelled: { label: "Cancelled", cls: "bg-rose-50 border-rose-200 text-rose-700" },
  no_show: { label: "No Show", cls: "bg-amber-50 border-amber-200 text-amber-700" },
};

const paymentStatusStyles = {
  pending: "bg-amber-50 border border-amber-200 text-amber-700",
  partial: "bg-blue-50 border border-blue-200 text-blue-700",
  paid: "bg-emerald-50 border border-emerald-200 text-emerald-700",
  refunded: "bg-gray-100 border border-gray-200 text-gray-600",
  failed: "bg-rose-50 border border-rose-200 text-rose-700",
};

/* ─── Main Detail Page ────────────────────────────────────────────────────── */
export default function ReservationDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  // Core state
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Action states
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState("");
  const [showCancel, setShowCancel] = useState(false);

  const fetchBookingDetail = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await api.get(`bookings/${id}/`);
      setBooking(data);
    } catch (err) {
      console.error("Failed to load booking:", err);
      setError(err.message || "Failed to load booking details.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookingDetail();
  }, [id]);

  const handleCheckIn = async () => {
    setActionLoading(true);
    setActionError("");
    try {
      await api.post(`bookings/${id}/check_in/`);
      await fetchBookingDetail();
    } catch (err) {
      console.error("Check-in failed:", err);
      // Give a highly readable error explanation
      setActionError(
        err.message || 
        "Check-in failed. Please verify that check-in date has arrived and the payment is fully or partially paid."
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handleCheckOut = async () => {
    setActionLoading(true);
    setActionError("");
    try {
      await api.post(`bookings/${id}/check_out/`);
      await fetchBookingDetail();
    } catch (err) {
      console.error("Check-out failed:", err);
      setActionError(err.message || "Check-out failed.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancel = async () => {
    setActionLoading(true);
    setActionError("");
    try {
      await api.post(`bookings/${id}/cancel/`);
      await fetchBookingDetail();
      setShowCancel(false);
    } catch (err) {
      console.error("Cancellation failed:", err);
      setActionError(err.message || "Cancellation failed.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleConfirm = async () => {
    setActionLoading(true);
    setActionError("");
    try {
      await api.patch(`bookings/${id}/update_status/`, { status: "confirmed" });
      await fetchBookingDetail();
    } catch (err) {
      console.error("Confirmation failed:", err);
      setActionError(err.message || "Failed to confirm booking.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleMarkAsPaid = async () => {
    setActionLoading(true);
    setActionError("");
    try {
      await api.patch(`bookings/${id}/`, { payment_status: "paid" });
      await fetchBookingDetail();
    } catch (err) {
      console.error("Payment update failed:", err);
      setActionError(err.message || "Failed to update payment status.");
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-32">
        <Loader2 className="w-10 h-10 text-[#0052CC] animate-spin" />
        <p className="text-sm text-gray-400 mt-2">Loading reservation details...</p>
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="flex flex-col items-center justify-center py-20 px-4">
        <AlertCircle className="w-10 h-10 text-rose-500" />
        <h3 className="text-lg font-bold text-gray-900 mt-3">Error Loading Booking</h3>
        <p className="text-sm text-gray-500 mt-1 max-w-sm text-center">{error || "Booking record not found."}</p>
        <button
          onClick={() => navigate("/reservations")}
          className="mt-5 px-5 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-semibold rounded-xl transition-colors"
        >
          Back to List
        </button>
      </div>
    );
  }

  const guest = booking.guest_details || {};
  const room = booking.room_details || {};
  const guestFullName = `${guest.first_name || ""} ${guest.last_name || ""}`.trim() || "Guest";
  const initials = guestFullName.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);

  const statusCfg = statusBadges[booking.status] || { label: booking.status, cls: "bg-gray-100 text-gray-700" };

  // Create timeline array
  const timeline = [];
  if (booking.created_at) {
    timeline.push({
      icon: History,
      color: "text-gray-500",
      bg: "bg-gray-100",
      title: "Booking Created",
      time: new Date(booking.created_at).toLocaleString(),
      detail: `Channel: ${booking.source_display || booking.source}`,
    });
  }
  if (booking.payment_status === "paid") {
    timeline.push({
      icon: CreditCard,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
      title: "Payment Successful",
      time: "Processed in full",
      detail: "Outstanding balance resolved.",
    });
  }
  if (booking.actual_check_in) {
    timeline.push({
      icon: LogIn,
      color: "text-blue-600",
      bg: "bg-blue-50",
      title: "Guest Checked In",
      time: new Date(booking.actual_check_in).toLocaleString(),
      detail: `Room occupied.`,
    });
  }
  if (booking.actual_check_out) {
    timeline.push({
      icon: CheckCircle2,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
      title: "Guest Checked Out",
      time: new Date(booking.actual_check_out).toLocaleString(),
      detail: `Housekeeping cleaning task triggered.`,
    });
  }
  if (booking.cancelled_at) {
    timeline.push({
      icon: XCircle,
      color: "text-rose-600",
      bg: "bg-rose-50",
      title: "Booking Cancelled",
      time: new Date(booking.cancelled_at).toLocaleString(),
      detail: `Allotment released.`,
    });
  }

  return (
    <div className="space-y-6 pb-4">
      {/* ── Breadcrumb + Header ─────────────────────────────────────────── */}
      <div style={fadeUp(0)}>
        {/* Breadcrumb */}
        <div className="flex items-center gap-1.5 text-xs text-gray-400 font-semibold mb-3">
          <button
            type="button"
            onClick={() => navigate("/reservations")}
            className="hover:text-[#0052CC] transition-colors flex items-center gap-1"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            Reservations
          </button>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-[#0052CC]">{booking.booking_reference}</span>
        </div>

        {/* Title row */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <h1 className="text-3xl font-bold text-gray-900 tracking-tight">
              {booking.booking_reference}
            </h1>
            <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 border rounded-full text-xs font-bold uppercase tracking-wider ${statusCfg.cls}`}>
              {statusCfg.label}
            </span>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-2 flex-wrap">
            {actionError && (
              <div className="bg-rose-50 border border-rose-100 text-rose-700 px-3 py-1.5 rounded-xl text-xs flex items-center gap-1 max-w-sm mr-2 animate-pulse">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{actionError}</span>
              </div>
            )}

            {booking.status === "pending" && (
              <button
                type="button"
                onClick={handleConfirm}
                disabled={actionLoading}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0052CC] hover:bg-[#0047b3] text-white text-sm font-semibold shadow-sm transition-all"
              >
                {actionLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                Confirm Booking
              </button>
            )}

            {booking.status === "confirmed" && (
              <button
                type="button"
                onClick={handleCheckIn}
                disabled={actionLoading}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0052CC] hover:bg-[#0047b3] text-white text-sm font-semibold shadow-sm transition-all"
              >
                {actionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogIn className="w-4 h-4" />}
                Check-In Guest
              </button>
            )}

            {booking.status === "checked_in" && (
              <button
                type="button"
                onClick={handleCheckOut}
                disabled={actionLoading}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold shadow-sm transition-all"
              >
                {actionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogIn className="w-4 h-4" />}
                Check-Out Guest
              </button>
            )}

            {booking.status === "checked_out" && (
              <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gray-100 text-gray-400 text-sm font-semibold border border-gray-200 select-none">
                Stay Completed ✓
              </span>
            )}

            {booking.status === "cancelled" && (
              <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-50 text-rose-400 text-sm font-semibold border border-rose-100 select-none">
                Cancelled
              </span>
            )}
          </div>
        </div>
      </div>

      {/* ── Main 2-column layout ─────────────────────────────────────────── */}
      <div className="grid grid-cols-1 xl:grid-cols-[1fr_300px] gap-6">
        {/* ── LEFT COLUMN ─────────────────────────────────────────────── */}
        <div className="space-y-5">

          {/* Guest Info Card */}
          <div
            style={fadeUp(0.06)}
            className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6"
          >
            <div className="flex items-start justify-between gap-4 flex-wrap">
              {/* Avatar + name */}
              <div className="flex items-center gap-4">
                <GuestAvatar name={guestFullName} initials={initials} />
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-xl font-bold text-gray-900">{guestFullName}</h2>
                  </div>
                  <p className="text-sm text-gray-400 mt-0.5">{guest.email || "No Email Provided"}</p>
                  <p className="text-sm text-gray-400 mt-0.5">{guest.phone || "No Phone Provided"}</p>
                  <div className="flex items-center gap-2 mt-2 flex-wrap">
                    {guest.is_vip && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-violet-50 border border-violet-200 rounded-full text-[10px] font-bold uppercase tracking-wider text-violet-700">
                        <Star className="w-2.5 h-2.5 fill-violet-600" />
                        VIP Guest
                      </span>
                    )}
                    {guest.is_blacklisted && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-rose-50 border border-rose-200 rounded-full text-[10px] font-bold uppercase tracking-wider text-rose-700">
                        Blacklisted
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-gray-100 grid grid-cols-2 md:grid-cols-3 gap-5">
              <InfoBlock
                label="Check-In"
                value={new Date(booking.check_in + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                sub="After 3:00 PM"
              />
              <InfoBlock
                label="Check-Out"
                value={new Date(booking.check_out + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                sub="Before 11:00 AM"
              />
              <InfoBlock
                label="Duration"
                value={`${booking.nights} Night${booking.nights > 1 ? "s" : ""}`}
                sub="Standard PMS Rate"
              />
            </div>

            <div className="mt-5 pt-5 border-t border-gray-100 grid grid-cols-2 md:grid-cols-3 gap-5">
              {/* Room */}
              <div>
                <SectionLabel>Room Assignment</SectionLabel>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <BedDouble className="w-4 h-4 text-[#0052CC]" />
                  <p className="text-base font-bold text-gray-900">Room {room.number || "Unassigned"}</p>
                </div>
                <p className="text-xs text-gray-400 mt-0.5 uppercase font-semibold text-[10px]">{room.type || "N/A"}</p>
              </div>

              {/* Payment */}
              <div>
                <SectionLabel>Payment Status</SectionLabel>
                <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold uppercase mt-0.5 ${paymentStatusStyles[booking.payment_status] || "bg-gray-100"}`}>
                  {booking.payment_status_display || booking.payment_status || "Pending"}
                </span>
                
                {booking.payment_status === "pending" && (
                  <button
                    onClick={handleMarkAsPaid}
                    disabled={actionLoading}
                    className="block text-[10px] text-[#0052CC] hover:underline font-bold mt-1.5 text-left"
                  >
                    Mark as Paid (Receive Cash)
                  </button>
                )}
              </div>

              {/* Amount */}
              <div>
                <SectionLabel>Total Amount</SectionLabel>
                <p className="text-2xl font-bold text-[#0052CC] tabular-nums mt-0.5">
                  ${parseFloat(booking.total_price || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
                <p className="text-xs text-gray-400 mt-0.5">Includes tax & services</p>
              </div>
            </div>
          </div>

          {/* Details & Services Breakdown */}
          <div
            style={fadeUp(0.12)}
            className="grid grid-cols-1 md:grid-cols-2 gap-5"
          >
            {/* Stay Details */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-lg bg-violet-50 flex items-center justify-center">
                  <Star className="w-4 h-4 text-violet-600" />
                </div>
                <h3 className="text-sm font-bold text-gray-900">Stay Context</h3>
              </div>
              
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                  <span className="text-xs font-semibold text-gray-500 uppercase">Adults</span>
                  <span className="text-sm font-bold text-gray-900">{booking.num_adults}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                  <span className="text-xs font-semibold text-gray-500 uppercase">Children</span>
                  <span className="text-sm font-bold text-gray-900">{booking.num_children}</span>
                </div>
                {booking.special_requests && (
                  <div className="p-3 bg-gray-50 rounded-xl">
                    <span className="block text-xs font-semibold text-gray-500 uppercase mb-1">Special Requests</span>
                    <p className="text-xs text-gray-700 font-medium leading-relaxed">{booking.special_requests}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Room Charges Breakdown */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center">
                  <DollarSign className="w-4 h-4 text-emerald-600" />
                </div>
                <h3 className="text-sm font-bold text-gray-900">Charges Summary</h3>
              </div>

              <div className="space-y-2.5">
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Room Cost</span>
                  <span className="font-semibold text-gray-900">${parseFloat(booking.total_room_cost || 0).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Service Charges</span>
                  <span className="font-semibold text-gray-900">${parseFloat(booking.service_charges || 0).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Taxes</span>
                  <span className="font-semibold text-gray-900">${parseFloat(booking.tax_amount || 0).toFixed(2)}</span>
                </div>
                {parseFloat(booking.discount_amount) > 0 && (
                  <div className="flex justify-between text-sm text-rose-600">
                    <span>Discount Applied</span>
                    <span className="font-semibold">-${parseFloat(booking.discount_amount).toFixed(2)}</span>
                  </div>
                )}
                <div className="border-t pt-2.5 flex justify-between font-bold text-base text-[#0052CC]">
                  <span>Total Charges</span>
                  <span>${parseFloat(booking.total_price || 0).toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ── RIGHT COLUMN ────────────────────────────────────────────── */}
        <div className="space-y-5">

          {/* Activity Timeline */}
          <div
            style={fadeUp(0.08)}
            className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5"
          >
            <div className="flex items-center gap-2 mb-5">
              <RefreshCw className="w-4 h-4 text-gray-400" />
              <h3 className="text-sm font-bold text-gray-900">Recent Activity</h3>
            </div>

            <div className="relative">
              {/* Vertical connector line */}
              <div className="absolute left-[15px] top-4 bottom-4 w-px bg-gray-100" />

              <div className="space-y-5">
                {timeline.map((item, i) => {
                  const Icon = item.icon;
                  return (
                    <div key={i} className="flex gap-3">
                      {/* Icon dot */}
                      <div
                        className={`w-8 h-8 rounded-full ${item.bg} flex items-center justify-center shrink-0 z-10 ring-2 ring-white`}
                      >
                        <Icon className={`w-3.5 h-3.5 ${item.color}`} />
                      </div>
                      <div className="pt-0.5 min-w-0">
                        <p className="text-sm font-semibold text-gray-900 leading-tight">
                          {item.title}
                        </p>
                        <p className="text-xs text-gray-400 mt-0.5">{item.time}</p>
                        {item.detail && (
                          <p className="text-xs text-gray-500 mt-0.5 font-medium">{item.detail}</p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Room Photo Card */}
          <div
            style={fadeUp(0.14)}
            className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden"
          >
            <div className="relative">
              <img
                src={`/images/${room.type?.toLowerCase().includes("suite") ? "Executive Suite.png" : "Deluxe Room.png"}`}
                alt="Room Assignment"
                className="w-full h-44 object-cover"
                onError={(e) => {
                  e.currentTarget.src = "/images/Deluxe Room.png";
                }}
              />
              {/* Overlay label */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent flex items-end p-4">
                <div>
                  <p className="text-[9px] font-bold uppercase tracking-widest text-white/60 mb-0.5">
                    Room Details
                  </p>
                  <p className="text-base font-bold text-white leading-tight">
                    Room {room.number || "Unassigned"}
                  </p>
                  <p className="text-xs text-white/70 mt-0.5">
                    {room.type || "N/A"} · Floor {room.floor}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Critical Actions */}
          {booking.status !== "cancelled" && booking.status !== "checked_out" && (
            <div
              style={fadeUp(0.18)}
              className="bg-white rounded-2xl border border-rose-100 shadow-sm p-5"
            >
              <div className="flex items-center gap-2 mb-3">
                <ShieldAlert className="w-4 h-4 text-rose-500" />
                <h3 className="text-sm font-bold text-rose-600">Critical Actions</h3>
              </div>
              <p className="text-xs text-gray-500 leading-relaxed mb-4">
                Cancelling this booking will automatically release Room {room.number} back to the available inventory.
              </p>
              <button
                type="button"
                onClick={() => setShowCancel(true)}
                className="w-full py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold text-sm transition-all flex items-center justify-center gap-2 active:scale-[0.98] shadow-sm shadow-rose-900/20"
              >
                <XCircle className="w-4 h-4" />
                Cancel Reservation
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Cancel modal */}
      {showCancel && (
        <CancelModal
          onClose={() => setShowCancel(false)}
          onConfirm={handleCancel}
          actionLoading={actionLoading}
        />
      )}
    </div>
  );
}
