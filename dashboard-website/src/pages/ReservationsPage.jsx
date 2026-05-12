import React, { useState } from "react";
import {
  Calendar,
  Filter,
  Star,
  MoreVertical,
  ChevronLeft,
  ChevronRight,
  Tag,
  Banknote,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { reservations } from "../data/reservationsMockData";

/* ─── Status badge styles ────────────────────────────────────────────────── */
const statusStyles = {
  "checked-in": "bg-emerald-100 text-emerald-700 border border-emerald-200",
  confirmed: "bg-blue-100    text-blue-700    border border-blue-200",
  pending: "bg-purple-100  text-purple-700  border border-purple-200",
  cancelled: "bg-rose-100    text-rose-600    border border-rose-200",
};

/* ─── Fade-up animation helper ───────────────────────────────────────────── */
const fadeUp = (delay = 0) => ({
  animation: `fade-slide-up 0.5s cubic-bezier(0.22,1,0.36,1) ${delay}s both`,
});

/* ─── Guest avatar ───────────────────────────────────────────────────────── */
function GuestAvatar({ guest, statusVariant }) {
  const [failed, setFailed] = useState(false);
  const isCancelled = statusVariant === "cancelled";
  const gradientClass = isCancelled
    ? "from-gray-400 to-gray-600"
    : "from-[#0052CC] to-purple-600";

  return (
    <div
      className={`w-10 h-10 rounded-full overflow-hidden ring-1 ring-gray-200 shrink-0 bg-gradient-to-br ${gradientClass} flex items-center justify-center ${isCancelled ? "grayscale" : ""}`}
    >
      {guest.image && !failed ? (
        <img
          src={guest.image}
          alt={guest.name}
          className="w-full h-full object-cover"
          onError={() => setFailed(true)}
        />
      ) : (
        <span className="text-white text-sm font-semibold">
          {guest.initials}
        </span>
      )}
    </div>
  );
}

/* ─── Main Page ──────────────────────────────────────────────────────────── */
export default function ReservationsPage() {
  const [view, setView] = useState("list"); // 'list' | 'calendar'
  const navigate = useNavigate();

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
              onClick={() => setView("list")}
              className={`px-4 py-2 text-sm font-medium transition-colors ${
                view === "list"
                  ? "bg-white text-gray-900 shadow-sm"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              List View
            </button>
            <button
              type="button"
              onClick={() => setView("calendar")}
              className={`px-4 py-2 text-sm font-medium transition-colors ${
                view === "calendar"
                  ? "bg-white text-gray-900"
                  : "text-gray-500 hover:text-gray-700"
              }`}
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
        {/* Filter bar */}
        <div className="flex flex-wrap items-center gap-2 px-5 py-4 border-b border-gray-100">
          <button
            type="button"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
          >
            <Calendar className="w-3.5 h-3.5 text-gray-500" />
            Oct 12 – Oct 19, 2023
          </button>
          <button
            type="button"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
          >
            <Filter className="w-3.5 h-3.5 text-gray-500" />
            Status: All
          </button>
          <button
            type="button"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
          >
            <Star className="w-3.5 h-3.5 text-gray-500" />
            Room Type
          </button>
          <button
            type="button"
            className="ml-auto text-xs font-bold uppercase tracking-wide text-[#0052CC] hover:text-[#0047b3] transition-colors"
          >
            Reset Filters
          </button>
        </div>

        {/* Table */}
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
              {reservations.map((row, i) => (
                <tr
                  key={row.id}
                  style={fadeUp(0.12 + i * 0.06)}
                  className="border-b border-gray-100 last:border-0 hover:bg-gray-50/70 transition-colors group"
                >
                  {/* Guest */}
                  <td className="px-5 py-4">
                    <div
                      className={`flex items-center gap-3 ${row.statusVariant === "cancelled" ? "opacity-70" : ""}`}
                    >
                      <GuestAvatar
                        guest={row.guest}
                        statusVariant={row.statusVariant}
                      />
                      <div>
                        <p className="text-sm font-bold text-gray-900">
                          {row.guest.name}
                        </p>
                        <p className="text-xs text-gray-400 mt-0.5">
                          {row.guest.ref}
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* Room */}
                  <td className="px-5 py-4">
                    <p className="text-sm font-bold text-gray-900">
                      {row.room.number}
                    </p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {row.room.type}
                    </p>
                  </td>

                  {/* Stay Duration */}
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      <div>
                        <p className="text-sm font-semibold text-gray-900">
                          {row.checkIn}
                        </p>
                        <p className="text-[10px] font-bold uppercase text-gray-400 tracking-wide">
                          IN
                        </p>
                      </div>
                      <ChevronRight className="w-3.5 h-3.5 text-gray-300 shrink-0" />
                      <div>
                        <p className="text-sm font-semibold text-gray-900">
                          {row.checkOut}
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
                      {row.amount}
                    </p>
                    <p
                      className={`text-xs mt-0.5 ${row.paymentStatus === "Refunded" ? "text-rose-500" : "text-gray-400"}`}
                    >
                      {row.paymentStatus}
                    </p>
                  </td>

                  {/* Status badge */}
                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex px-3 py-1 rounded-full text-[11px] font-bold tracking-wide ${statusStyles[row.statusVariant]}`}
                    >
                      {row.status}
                    </span>
                  </td>

                  {/* Actions */}
                  <td className="px-5 py-4">
                    <button
                      type="button"
                      className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
                      aria-label="Actions"
                    >
                      <MoreVertical className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between px-5 py-4 border-t border-gray-100">
          <p className="text-sm text-gray-500">
            Showing 1 to 4 of{" "}
            <span className="font-semibold text-gray-800">28</span> entries
          </p>
          <div className="flex items-center gap-1">
            <button
              type="button"
              className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 transition-colors"
              disabled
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
              7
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
              Next 24H
            </span>
          </div>
          <p className="text-3xl font-bold text-[#0052CC] tabular-nums">
            12 Arrivals
          </p>
          <p className="text-xs text-gray-500 mt-1.5 leading-relaxed">
            Expected check-ins for tomorrow morning.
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
            3 Arrivals
          </p>
          <p className="text-xs text-gray-500 mt-1.5 leading-relaxed">
            Returning platinum members arriving today.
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
            $14,502.80
          </p>
          <p className="text-xs text-gray-500 mt-1.5 leading-relaxed">
            Outstanding balance from pending confirmations.
          </p>
        </div>
      </div>
    </div>
  );
}
