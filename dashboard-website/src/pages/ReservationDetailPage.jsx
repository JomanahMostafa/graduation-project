import React, { useState } from "react";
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
  Car,
  Plus,
  Clock,
  Mail,
  ShieldAlert,
  XCircle,
  RefreshCw,
  History,
  Star,
  AlertTriangle,
} from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";

/* ─── Animation helper ────────────────────────────────────────────────────── */
const fadeUp = (delay = 0) => ({
  animation: `fade-slide-up 0.5s cubic-bezier(0.22,1,0.36,1) ${delay}s both`,
});

/* ─── Reservation data keyed by booking ID ────────────────────────────────── */
const RESERVATION_DATA = {
  b2: {
    bookingId: "BK-1052",
    status: "confirmed",
    guest: {
      name: "Mohammed",
      email: "mo.eid@example.com",
      initials: "MO",
      isVip: true,
      stayCount: 4,
    },
    checkIn: { date: "Oct 12, 2023", time: "After 3:00 PM" },
    checkOut: { date: "Oct 15, 2023", time: "Before 11:00 AM" },
    nights: 3,
    rateType: "Standard Rate",
    room: { name: "Suite 402", fullName: "Executive Suite 402", type: "Executive King Garden View" },
    view: "Garden View",
    bed: "King Bed",
    size: "55m²",
    payment: {
      status: "paid",
      amount: "$1,245.00",
      note: "Including taxes & fees",
      method: "Visa ending in •••• 4242",
    },
    preferences: [
      { icon: Droplets, label: "Complimentary Water", detail: "Still mineral water on arrival" },
      { icon: ArrowUp, label: "High Floor", detail: "Prefers above 5th floor if possible" },
    ],
    services: [
      { label: "Breakfast Buffet (3 days)", price: "$75.00" },
      { label: "Airport Shuttle (One-way)", price: "$45.00" },
    ],
    timeline: [
      {
        icon: Mail,
        color: "text-emerald-600",
        bg: "bg-emerald-50",
        title: "Confirmation Email Sent",
        time: "Today at 10:24 AM",
        detail: null,
      },
      {
        icon: CreditCard,
        color: "text-blue-600",
        bg: "bg-blue-50",
        title: "Payment Successful",
        time: "Yesterday at 4:15 PM",
        detail: "Auth Code: 884122",
      },
      {
        icon: History,
        color: "text-gray-500",
        bg: "bg-gray-100",
        title: "Booking Created",
        time: "Aug 24, 2023 at 11:30 AM",
        detail: "Channel: Direct Website",
      },
    ],
  },
};

/* ─── Guest Avatar ────────────────────────────────────────────────────────── */
function GuestAvatar({ name, initials, size = "lg" }) {
  const [failed, setFailed] = useState(false);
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
function CancelModal({ onClose, onConfirm }) {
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
              Cancellation at this stage may incur a{" "}
              <span className="font-bold">$250 penalty fee</span> based on the
              current policy.
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 font-semibold text-sm transition-colors"
            >
              Keep Reservation
            </button>
            <button
              type="button"
              onClick={onConfirm}
              className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold text-sm transition-colors"
            >
              Cancel Anyway
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── Main Detail Page ────────────────────────────────────────────────────── */
export default function ReservationDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [showCancel, setShowCancel] = useState(false);
  const [checkedIn, setCheckedIn] = useState(false);

  const res = RESERVATION_DATA[id] || RESERVATION_DATA["b2"];

  return (
    <div className="space-y-6 pb-4">
      {/* ── Breadcrumb + Header ─────────────────────────────────────────── */}
      <div style={fadeUp(0)}>
        {/* Breadcrumb */}
        <div className="flex items-center gap-1.5 text-xs text-gray-400 font-semibold mb-3">
          <button
            type="button"
            onClick={() => navigate("/reservations/calendar")}
            className="hover:text-[#0052CC] transition-colors flex items-center gap-1"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            Reservations
          </button>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-[#0052CC]">{res.bookingId}</span>
        </div>

        {/* Title row */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <h1 className="text-3xl font-bold text-gray-900 tracking-tight">
              {res.bookingId}
            </h1>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 border border-emerald-200 rounded-full text-xs font-bold text-emerald-700 uppercase tracking-wider">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Confirmed
            </span>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-gray-200 bg-white text-sm font-semibold text-gray-700 hover:bg-gray-50 hover:shadow-sm transition-all shadow-sm"
            >
              <Printer className="w-4 h-4 text-gray-500" />
              Print Invoice
            </button>
            <button
              type="button"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-gray-200 bg-white text-sm font-semibold text-gray-700 hover:bg-gray-50 hover:shadow-sm transition-all shadow-sm"
            >
              <Pencil className="w-4 h-4 text-gray-500" />
              Edit Booking
            </button>
            <button
              type="button"
              onClick={() => setCheckedIn(true)}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold shadow-sm transition-all active:scale-[0.98] ${
                checkedIn
                  ? "bg-emerald-500 hover:bg-emerald-600 text-white"
                  : "bg-[#0052CC] hover:bg-[#0047b3] text-white shadow-blue-900/20"
              }`}
            >
              <LogIn className="w-4 h-4" />
              {checkedIn ? "Checked In ✓" : "Check-In Guest"}
            </button>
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
                <GuestAvatar name={res.guest.name} initials={res.guest.initials} />
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-xl font-bold text-gray-900">{res.guest.name}</h2>
                  </div>
                  <p className="text-sm text-gray-400 mt-0.5">{res.guest.email}</p>
                  <div className="flex items-center gap-2 mt-2 flex-wrap">
                    {res.guest.isVip && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-violet-50 border border-violet-200 rounded-full text-[10px] font-bold uppercase tracking-wider text-violet-700">
                        <Star className="w-2.5 h-2.5 fill-violet-600" />
                        VIP Guest
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-blue-50 border border-blue-200 rounded-full text-[10px] font-bold uppercase tracking-wider text-blue-700">
                      {res.guest.stayCount}th Stay
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                className="text-xs font-bold text-[#0052CC] hover:text-[#0047b3] underline underline-offset-2 transition-colors shrink-0"
              >
                View Full Profile ↗
              </button>
            </div>

            <div className="mt-6 pt-5 border-t border-gray-100 grid grid-cols-2 md:grid-cols-3 gap-5">
              <InfoBlock
                label="Check-In"
                value={res.checkIn.date}
                sub={res.checkIn.time}
              />
              <InfoBlock
                label="Check-Out"
                value={res.checkOut.date}
                sub={res.checkOut.time}
              />
              <InfoBlock
                label="Duration"
                value={`${res.nights} Nights`}
                sub={res.rateType}
              />
            </div>

            <div className="mt-5 pt-5 border-t border-gray-100 grid grid-cols-2 md:grid-cols-3 gap-5">
              {/* Room */}
              <div>
                <SectionLabel>Room Assignment</SectionLabel>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <BedDouble className="w-4 h-4 text-[#0052CC]" />
                  <p className="text-base font-bold text-gray-900">{res.room.name}</p>
                </div>
                <p className="text-xs text-gray-400 mt-0.5">{res.room.type}</p>
              </div>

              {/* Payment */}
              <div>
                <SectionLabel>Payment Status</SectionLabel>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-50 border border-emerald-200 rounded-lg text-xs font-bold text-emerald-700 mt-0.5">
                  <CheckCircle2 className="w-3 h-3" />
                  Paid in Full
                </span>
                <p className="text-xs text-gray-400 mt-1.5">{res.payment.method}</p>
              </div>

              {/* Amount */}
              <div>
                <SectionLabel>Total Amount</SectionLabel>
                <p className="text-2xl font-bold text-[#0052CC] tabular-nums mt-0.5">
                  {res.payment.amount}
                </p>
                <p className="text-xs text-gray-400 mt-0.5">{res.payment.note}</p>
              </div>
            </div>
          </div>

          {/* Preferences + Services row */}
          <div
            style={fadeUp(0.12)}
            className="grid grid-cols-1 md:grid-cols-2 gap-5"
          >
            {/* Guest Preferences */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-lg bg-violet-50 flex items-center justify-center">
                  <Star className="w-4 h-4 text-violet-600" />
                </div>
                <h3 className="text-sm font-bold text-gray-900">Guest Preferences</h3>
              </div>
              <div className="space-y-3">
                {res.preferences.map(({ icon: Icon, label, detail }) => (
                  <div
                    key={label}
                    className="flex items-start gap-3 p-3 bg-gray-50 rounded-xl hover:bg-gray-100/80 transition-colors"
                  >
                    <div className="w-8 h-8 rounded-lg bg-white border border-gray-200 flex items-center justify-center shrink-0 shadow-sm">
                      <Icon className="w-4 h-4 text-gray-500" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-900">{label}</p>
                      <p className="text-xs text-gray-400 mt-0.5">{detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Add-ons & Services */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-lg bg-orange-50 flex items-center justify-center">
                  <Utensils className="w-4 h-4 text-orange-500" />
                </div>
                <h3 className="text-sm font-bold text-gray-900">Add-ons & Services</h3>
              </div>
              <div className="space-y-2.5">
                {res.services.map(({ label, price }) => (
                  <div
                    key={label}
                    className="flex items-center justify-between py-2.5 px-3 bg-gray-50 rounded-xl hover:bg-gray-100/80 transition-colors"
                  >
                    <p className="text-sm font-semibold text-gray-800">{label}</p>
                    <span className="text-sm font-bold text-gray-900 tabular-nums">
                      {price}
                    </span>
                  </div>
                ))}
              </div>
              <button
                type="button"
                className="mt-4 w-full flex items-center justify-center gap-1.5 py-2 rounded-xl border border-dashed border-gray-300 text-sm font-semibold text-[#0052CC] hover:bg-blue-50/50 hover:border-blue-300 transition-all"
              >
                <Plus className="w-4 h-4" />
                Add New Service
              </button>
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
                {res.timeline.map(({ icon: Icon, color, bg, title, time, detail }, i) => (
                  <div key={i} className="flex gap-3">
                    {/* Icon dot */}
                    <div
                      className={`w-8 h-8 rounded-full ${bg} flex items-center justify-center shrink-0 z-10 ring-2 ring-white`}
                    >
                      <Icon className={`w-3.5 h-3.5 ${color}`} />
                    </div>
                    <div className="pt-0.5 min-w-0">
                      <p className="text-sm font-semibold text-gray-900 leading-tight">
                        {title}
                      </p>
                      <p className="text-xs text-gray-400 mt-0.5">{time}</p>
                      {detail && (
                        <p className="text-xs text-gray-500 mt-0.5 font-medium">{detail}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <button
              type="button"
              className="mt-5 w-full py-2 rounded-xl border border-gray-200 text-xs font-bold text-[#0052CC] hover:bg-blue-50/50 transition-colors"
            >
              View Full History
            </button>
          </div>

          {/* Room Photo Card */}
          <div
            style={fadeUp(0.14)}
            className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden"
          >
            <div className="relative">
              <img
                src="/executive_suite.png"
                alt="Executive Suite 402"
                className="w-full h-44 object-cover"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                  e.currentTarget.nextElementSibling.style.display = "flex";
                }}
              />
              {/* Fallback gradient */}
              <div
                className="w-full h-44 bg-gradient-to-br from-slate-700 to-slate-900 hidden items-center justify-center"
              >
                <BedDouble className="w-10 h-10 text-white/40" />
              </div>
              {/* Overlay label */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent flex items-end p-4">
                <div>
                  <p className="text-[9px] font-bold uppercase tracking-widest text-white/60 mb-0.5">
                    Current Assignment
                  </p>
                  <p className="text-base font-bold text-white leading-tight">
                    {res.room.fullName}
                  </p>
                  <p className="text-xs text-white/70 mt-0.5">
                    {res.view} · {res.bed} · {res.size}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Critical Actions */}
          <div
            style={fadeUp(0.18)}
            className="bg-white rounded-2xl border border-rose-100 shadow-sm p-5"
          >
            <div className="flex items-center gap-2 mb-3">
              <ShieldAlert className="w-4 h-4 text-rose-500" />
              <h3 className="text-sm font-bold text-rose-600">Critical Actions</h3>
            </div>
            <p className="text-xs text-gray-500 leading-relaxed mb-4">
              Cancelling this reservation may incur a{" "}
              <span className="font-semibold text-gray-800">$250 fee</span> based
              on the current policy.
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
        </div>
      </div>

      {/* Cancel modal */}
      {showCancel && (
        <CancelModal
          onClose={() => setShowCancel(false)}
          onConfirm={() => {
            setShowCancel(false);
            navigate("/reservations/calendar");
          }}
        />
      )}
    </div>
  );
}
