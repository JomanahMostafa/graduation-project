import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  MoreVertical,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  BarChart3,
  Search,
} from "lucide-react";
import { roomsInventory, roomsSummary } from "../data/roomsMockData";

const typeStyles = {
  suite: "bg-purple-100 text-purple-800 border border-purple-200",
  deluxe: "bg-gray-100 text-gray-700 border border-gray-200",
  standard: "bg-slate-200 text-slate-800 border border-slate-300",
};

const statusStyles = {
  available: { dot: "bg-emerald-500", text: "text-emerald-700" },
  occupied: { dot: "bg-purple-500", text: "text-purple-700" },
  maintenance: { dot: "bg-red-500", text: "text-red-700" },
};

export default function RoomsPage() {
  const [hoveredId, setHoveredId] = useState(null);
  const navigate = useNavigate();

  return (
    <div className="space-y-6 sm:space-y-8">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0 max-w-3xl">
          <p className="text-[#0052CC] text-xs font-bold tracking-widest uppercase mb-2">
            Room management
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 tracking-tight mb-2">
            Room Inventory
          </h1>
          <p className="text-gray-600 text-sm sm:text-base leading-relaxed">
            Real-time status of your property&apos;s accommodation units and
            pricing management.
          </p>
        </div>

        <div className="flex flex-wrap gap-3 shrink-0">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm px-5 py-4 min-w-[7.5rem]">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
              Available
            </p>
            <p className="text-3xl font-bold text-emerald-600 tabular-nums">
              {roomsSummary.available}
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm px-5 py-4 min-w-[7.5rem]">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
              Occupied
            </p>
            <p className="text-3xl font-bold text-purple-600 tabular-nums">
              {roomsSummary.occupied}
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100/80 shadow-sm overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-gray-100 flex flex-col gap-3 xl:flex-row xl:items-center xl:gap-4">
          <div className="relative flex-1 min-w-0">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="search"
              placeholder="Search room number, type, or guest..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F8F9FB] border border-gray-200/80 text-sm focus:outline-none focus:ring-2 focus:ring-[#0052CC]/20 focus:border-[#0052CC]/40"
            />
          </div>
          <div className="flex flex-col sm:flex-row gap-2 sm:items-center shrink-0 xl:ml-auto">
            <select
              className="appearance-none w-full sm:w-40 pl-3 pr-9 py-2.5 rounded-xl border border-gray-200 bg-white text-sm font-medium text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#0052CC]/20 bg-[length:1rem] bg-[right_0.6rem_center] bg-no-repeat cursor-pointer"
              style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%2364748b'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'/%3E%3C/svg%3E")`,
              }}
            >
              <option>All Statuses</option>
              <option>Available</option>
              <option>Occupied</option>
              <option>Maintenance</option>
            </select>
            <select
              className="appearance-none w-full sm:w-44 pl-3 pr-9 py-2.5 rounded-xl border border-gray-200 bg-white text-sm font-medium text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#0052CC]/20 bg-[length:1rem] bg-[right_0.6rem_center] bg-no-repeat cursor-pointer"
              style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%2364748b'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'/%3E%3C/svg%3E")`,
              }}
            >
              <option>All Room Types</option>
              <option>Suite</option>
              <option>Deluxe</option>
              <option>Standard</option>
            </select>
            <button
              type="button"
              className="shrink-0 inline-flex items-center justify-center w-11 h-11 rounded-xl border border-gray-200 bg-white text-gray-600 hover:bg-gray-50 active:scale-95 transition-transform"
              aria-label="More filters"
            >
              <SlidersHorizontal className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px]">
            <thead>
              <tr className="bg-[#FAFBFC] border-b border-gray-100">
                {[
                  "Room details",
                  "Type",
                  "Status",
                  "Floor",
                  "Price / night",
                  "",
                ].map((h, i) => (
                  <th key={i} className="px-4 sm:px-6 py-3 text-left">
                    {h ? (
                      <span className="text-gray-500 text-[11px] font-bold uppercase tracking-wider">
                        {h}
                      </span>
                    ) : null}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {roomsInventory.map((room) => {
                const st = statusStyles[room.statusVariant];
                const rowActive = hoveredId === room.id;
                return (
                  <tr
                    key={room.id}
                    className={`border-b border-gray-100 last:border-0 transition-colors ${rowActive ? "bg-sky-50/80" : "bg-white hover:bg-gray-50/80"}`}
                    onMouseEnter={() => setHoveredId(room.id)}
                    onMouseLeave={() => setHoveredId(null)}
                  >
                    <td className="px-4 sm:px-6 py-4">
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={room.image}
                          alt=""
                          className="w-14 h-14 rounded-xl object-cover ring-1 ring-gray-100 shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-bold text-gray-900">
                            {room.number}
                          </p>
                          <p className="text-sm text-gray-500 truncate">
                            {room.details}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 sm:px-6 py-4">
                      <span
                        className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold ${typeStyles[room.typeVariant]}`}
                      >
                        {room.type}
                      </span>
                    </td>
                    <td className="px-4 sm:px-6 py-4">
                      <span
                        className={`inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wide ${st.text}`}
                      >
                        <span className={`w-2 h-2 rounded-full ${st.dot}`} />
                        {room.status}
                      </span>
                    </td>
                    <td className="px-4 sm:px-6 py-4">
                      <span className="text-sm font-semibold text-gray-800 tabular-nums">
                        {room.floor}
                      </span>
                    </td>
                    <td className="px-4 sm:px-6 py-4">
                      <span className="text-sm font-bold text-gray-900 tabular-nums">
                        {room.price}
                      </span>
                    </td>
                    <td className="px-4 sm:px-6 py-4 text-right">
                      <button
                        type="button"
                        className="p-2 rounded-lg hover:bg-gray-100 text-gray-400 inline-flex"
                        aria-label="Actions"
                        onClick={() => navigate(`/rooms/${room.id}/edit`)}
                      >
                        <MoreVertical className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between px-4 sm:px-6 py-4 border-t border-gray-100 bg-white">
          <p className="text-sm text-gray-500">
            Showing{" "}
            <span className="font-semibold text-gray-800">
              {roomsSummary.pageSize}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-gray-800">
              {roomsSummary.totalListed}
            </span>{" "}
            rooms
          </p>
          <div className="flex items-center gap-1">
            <button
              type="button"
              className="px-3 py-1.5 rounded-lg text-sm font-medium text-gray-500 hover:bg-gray-100 disabled:opacity-40"
              disabled
            >
              <span className="hidden sm:inline">Previous</span>
              <ChevronLeft className="w-5 h-5 sm:hidden" />
            </button>
            {[1, 2, 3].map((p) => (
              <button
                key={p}
                type="button"
                className={`min-w-[2.25rem] px-3 py-1.5 rounded-lg text-sm font-semibold ${p === 1 ? "bg-[#0052CC] text-white shadow-sm" : "text-gray-600 hover:bg-gray-100"}`}
              >
                {p}
              </button>
            ))}
            <button
              type="button"
              className="px-3 py-1.5 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 inline-flex items-center gap-1"
            >
              <span className="hidden sm:inline">Next</span>
              <ChevronRight className="w-5 h-5 sm:hidden" />
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        <div className="relative overflow-hidden rounded-2xl min-h-[220px] sm:min-h-[260px] border border-gray-200/80 shadow-md group">
          <div
            className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
            style={{ backgroundImage: `url('/images/lobby-view.png')` }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/50 to-black/20" />
          <div className="relative h-full min-h-[220px] sm:min-h-[260px] flex flex-col justify-end p-6 sm:p-8">
            <h3 className="text-xl font-bold text-white mb-2">
              Occupancy Optimization
            </h3>
            <p className="text-sm sm:text-base text-white/90 leading-relaxed max-w-xl">
              Revenue management suggests a 15% increase in pricing for weekend
              Suite bookings based on historical demand patterns.
            </p>
          </div>
        </div>

        <div className="rounded-2xl bg-[#0052CC] text-white p-6 sm:p-8 shadow-md flex flex-col justify-between gap-6 min-h-[220px] sm:min-h-[260px]">
          <div>
            <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center mb-4">
              <BarChart3 className="w-5 h-5 text-white" />
            </div>
            <h3 className="text-xl font-bold mb-2">Maintenance Alerts</h3>
            <p className="text-sm sm:text-base text-white/90 leading-relaxed">
              3 rooms on Floor 1 are scheduled for deep cleaning in the next 4
              hours. Ensure housekeeping staff is notified.
            </p>
          </div>
          <button
            type="button"
            className="self-start bg-sky-100 text-[#0052CC] font-semibold px-5 py-2.5 rounded-xl hover:bg-white transition-colors text-sm"
          >
            View Schedule
          </button>
        </div>
      </div>
    </div>
  );
}
