import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  MoreVertical,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  BarChart3,
  Search,
  Loader2,
  AlertCircle,
  Plus
} from "lucide-react";
import { api } from "../utils/api";

const typeStyles = {
  single: "bg-slate-100 text-slate-700 border border-slate-200",
  double: "bg-zinc-100 text-zinc-700 border border-zinc-200",
  triple: "bg-indigo-100 text-indigo-700 border border-indigo-200",
  suite: "bg-purple-100 text-purple-800 border border-purple-200",
  family: "bg-pink-100 text-pink-700 border border-pink-200",
  deluxe: "bg-blue-100 text-blue-700 border border-blue-200",
  presidential: "bg-amber-100 text-amber-700 border border-amber-200",
};

const statusStyles = {
  available: { dot: "bg-emerald-500", text: "text-emerald-700" },
  occupied: { dot: "bg-purple-500", text: "text-purple-700" },
  cleaning: { dot: "bg-blue-500", text: "text-blue-700" },
  maintenance: { dot: "bg-orange-500", text: "text-orange-700" },
  out_of_order: { dot: "bg-red-500", text: "text-red-700" },
};

const defaultRoomImage = "/images/room-1.png";

export default function RoomsPage() {
  const [hoveredId, setHoveredId] = useState(null);
  const navigate = useNavigate();

  // State managers
  const [rooms, setRooms] = useState([]);
  const [stats, setStats] = useState({ available: 0, occupied: 0, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  
  // Filters
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [page, setPage] = useState(1);
  const [count, setCount] = useState(0);

  const pageSize = 20;

  const fetchStats = async () => {
    try {
      const data = await api.get("rooms/stats/");
      setStats({
        available: data.available_rooms || 0,
        occupied: data.occupied_rooms || 0,
        total: data.total_rooms || 0,
      });
    } catch (err) {
      console.error("Failed to load room stats:", err);
    }
  };

  const fetchRooms = async () => {
    setLoading(true);
    setError("");
    try {
      const params = [];
      if (search) params.push(`search=${encodeURIComponent(search)}`);
      if (statusFilter) params.push(`status=${encodeURIComponent(statusFilter)}`);
      if (typeFilter) params.push(`type=${encodeURIComponent(typeFilter)}`);
      params.push(`page=${page}`);

      const query = params.length > 0 ? `?${params.join("&")}` : "";
      const data = await api.get(`rooms/${query}`);
      
      setRooms(data.results || []);
      setCount(data.count || 0);
    } catch (err) {
      console.error("Failed to fetch rooms:", err);
      setError(err.message || "Could not retrieve room inventory from server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  useEffect(() => {
    fetchRooms();
  }, [search, statusFilter, typeFilter, page]);

  const totalPages = Math.ceil(count / pageSize) || 1;

  const handleSearchChange = (e) => {
    setSearch(e.target.value);
    setPage(1);
  };

  const handleStatusChange = (e) => {
    setStatusFilter(e.target.value);
    setPage(1);
  };

  const handleTypeChange = (e) => {
    setTypeFilter(e.target.value);
    setPage(1);
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Header section */}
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

        <div className="flex flex-wrap gap-3 shrink-0 items-center">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm px-5 py-4 min-w-[7.5rem]">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
              Available
            </p>
            <p className="text-3xl font-bold text-emerald-600 tabular-nums">
              {stats.available}
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm px-5 py-4 min-w-[7.5rem]">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
              Occupied
            </p>
            <p className="text-3xl font-bold text-purple-600 tabular-nums">
              {stats.occupied}
            </p>
          </div>
          <button
            onClick={() => navigate("/rooms/new")}
            className="inline-flex items-center gap-2 px-5 py-4 rounded-2xl bg-[#0052CC] hover:bg-[#0047b3] text-white font-semibold text-sm transition-all shadow-sm active:scale-[0.98] cursor-pointer"
          >
            <Plus className="w-5 h-5" />
            Add Room
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-800 rounded-2xl flex items-center gap-3 text-xs sm:text-sm">
          <AlertCircle className="w-5 h-5 shrink-0 text-red-600" />
          <div>{error}</div>
        </div>
      )}

      {/* Main Inventory Card */}
      <div className="bg-white rounded-2xl border border-gray-100/80 shadow-sm overflow-hidden">
        
        {/* Filter Toolbar */}
        <div className="p-4 sm:p-5 border-b border-gray-100 flex flex-col gap-3 xl:flex-row xl:items-center xl:gap-4">
          <div className="relative flex-1 min-w-0">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="search"
              value={search}
              onChange={handleSearchChange}
              placeholder="Search room number, description..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F8F9FB] border border-gray-200/80 text-sm focus:outline-none focus:ring-2 focus:ring-[#0052CC]/20 focus:border-[#0052CC]/40"
            />
          </div>
          
          <div className="flex flex-col sm:flex-row gap-2 sm:items-center shrink-0 xl:ml-auto">
            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={handleStatusChange}
              className="appearance-none w-full sm:w-40 pl-3 pr-9 py-2.5 rounded-xl border border-gray-200 bg-white text-sm font-medium text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#0052CC]/20 bg-[length:1rem] bg-[right_0.6rem_center] bg-no-repeat cursor-pointer"
              style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%2364748b'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'/%3E%3C/svg%3E")`,
              }}
            >
              <option value="">All Statuses</option>
              <option value="available">Available</option>
              <option value="occupied">Occupied</option>
              <option value="cleaning">Under Cleaning</option>
              <option value="maintenance">Under Maintenance</option>
              <option value="out_of_order">Out of Order</option>
            </select>

            {/* Room Type Filter */}
            <select
              value={typeFilter}
              onChange={handleTypeChange}
              className="appearance-none w-full sm:w-44 pl-3 pr-9 py-2.5 rounded-xl border border-gray-200 bg-white text-sm font-medium text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#0052CC]/20 bg-[length:1rem] bg-[right_0.6rem_center] bg-no-repeat cursor-pointer"
              style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%2364748b'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'/%3E%3C/svg%3E")`,
              }}
            >
              <option value="">All Room Types</option>
              <option value="single">Single Room</option>
              <option value="double">Double Room</option>
              <option value="triple">Triple Room</option>
              <option value="suite">Suite</option>
              <option value="family">Family Room</option>
              <option value="deluxe">Deluxe Room</option>
              <option value="presidential">Presidential Suite</option>
            </select>
          </div>
        </div>

        {/* Loading Spinner */}
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center gap-3 text-gray-500">
            <Loader2 className="w-8 h-8 animate-spin text-[#0052CC]" />
            <p className="text-xs">Fetching room profiles...</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px]">
              <thead>
                <tr className="bg-[#FAFBFC] border-b border-gray-100">
                  {[
                    "Room number",
                    "Type",
                    "Status",
                    "Floor",
                    "Capacity",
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
                {rooms.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center py-12 text-sm text-gray-500">
                      No rooms registered. {search || statusFilter || typeFilter ? "Try clearing your filters." : "Create your first room profile to get started!"}
                    </td>
                  </tr>
                ) : (
                  rooms.map((room) => {
                    const st = statusStyles[room.status] || { dot: "bg-gray-400", text: "text-gray-600" };
                    const rowActive = hoveredId === room.id;
                    const typeLabel = room.type_display || room.type;
                    const statusLabel = room.status_display || room.status;

                    return (
                      <tr
                        key={room.id}
                        className={`border-b border-gray-100 last:border-0 transition-colors ${rowActive ? "bg-sky-50/85" : "bg-white hover:bg-gray-50/80"}`}
                        onMouseEnter={() => setHoveredId(room.id)}
                        onMouseLeave={() => setHoveredId(null)}
                      >
                        <td className="px-4 sm:px-6 py-4">
                          <div className="flex items-center gap-3 min-w-0">
                            <img
                              src={room.image || defaultRoomImage}
                              alt=""
                              className="w-14 h-14 rounded-xl object-cover ring-1 ring-gray-100 shrink-0"
                            />
                            <div className="min-w-0">
                              <p className="font-bold text-gray-900">
                                Room {room.number}
                              </p>
                              <p className="text-sm text-gray-500 truncate max-w-[200px]">
                                {room.description || "No description provided."}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 sm:px-6 py-4">
                          <span
                            className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${typeStyles[room.type] || "bg-gray-100 text-gray-700 border border-gray-200"}`}
                          >
                            {typeLabel}
                          </span>
                        </td>
                        <td className="px-4 sm:px-6 py-4">
                          <span
                            className={`inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wide whitespace-nowrap ${st.text}`}
                          >
                            <span className={`w-2 h-2 rounded-full ${st.dot}`} />
                            {statusLabel}
                          </span>
                        </td>
                        <td className="px-4 sm:px-6 py-4">
                          <span className="text-sm font-semibold text-gray-800 tabular-nums">
                            {room.floor < 10 ? `0${room.floor}` : room.floor}
                          </span>
                        </td>
                        <td className="px-4 sm:px-6 py-4">
                          <span className="text-sm font-semibold text-gray-800 tabular-nums">
                            {room.capacity} guest{room.capacity > 1 ? "s" : ""}
                          </span>
                        </td>
                        <td className="px-4 sm:px-6 py-4">
                          <span className="text-sm font-bold text-gray-900 tabular-nums">
                            ${parseFloat(room.price).toFixed(2)}
                          </span>
                        </td>
                        <td className="px-4 sm:px-6 py-4 text-right">
                          <button
                            type="button"
                            className="p-2 rounded-lg hover:bg-gray-100 text-gray-400 inline-flex cursor-pointer"
                            aria-label="Actions"
                            onClick={() => navigate(`/rooms/${room.number}/edit`)}
                          >
                            <MoreVertical className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Toolbar */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between px-4 sm:px-6 py-4 border-t border-gray-100 bg-white">
          <p className="text-sm text-gray-500">
            Showing{" "}
            <span className="font-semibold text-gray-800">
              {rooms.length}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-gray-800">
              {count}
            </span>{" "}
            rooms
          </p>
          <div className="flex items-center gap-1">
            <button
              type="button"
              className="px-3 py-1.5 rounded-lg text-sm font-medium text-gray-500 hover:bg-gray-100 disabled:opacity-40 flex items-center gap-1"
              disabled={page === 1}
              onClick={() => setPage(prev => Math.max(prev - 1, 1))}
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Previous</span>
            </button>
            
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPage(p)}
                className={`min-w-[2.25rem] px-3 py-1.5 rounded-lg text-sm font-semibold transition-all ${p === page ? "bg-[#0052CC] text-white shadow-sm" : "text-gray-600 hover:bg-gray-100"}`}
              >
                {p}
              </button>
            ))}

            <button
              type="button"
              className="px-3 py-1.5 rounded-lg text-sm font-medium text-gray-500 hover:bg-gray-100 disabled:opacity-40 flex items-center gap-1"
              disabled={page >= totalPages}
              onClick={() => setPage(prev => Math.min(prev + 1, totalPages))}
            >
              <span>Next</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Decorative occupancy optimization cards */}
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
            className="self-start bg-sky-100 text-[#0052CC] font-semibold px-5 py-2.5 rounded-xl hover:bg-white transition-colors text-sm cursor-pointer"
          >
            View Schedule
          </button>
        </div>
      </div>
    </div>
  );
}
